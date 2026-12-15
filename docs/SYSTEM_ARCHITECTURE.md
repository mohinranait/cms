# System Architecture

## 1. Big picture

```
                    ┌──────────────────────── one Next.js app ────────────────────────┐
 admin host         │  (cms)  /admin/*  /login  /register     Server Actions + RHF/Zod │
 cms.akaar.xyz ───► │            │                                                     │
                    │            ▼                                                     │
 store hosts        │  proxy.ts ─ host → tenant → theme ─► rewrite                    │
 <slug>.akaar.xyz   │            │                                                     │
 shop.example.com ─►│            ├─► (store-core)/s/[host]/[[...path]]   core engine  │
                    │            └─► (store-<legacy>)/t/<key>/[host]/…   ported themes│
                    │                                                                  │
                    │  features/*/server ──► Prisma 8 ──► PostgreSQL (CMS data)        │
                    │  services/ams      ──► AMS REST API (commerce data, per store)   │
                    │  lib/cache         ──► Next data cache (tenant tags) [+ Redis]   │
                    └──────────────────────────────────────────────────────────────────┘
```

- **CMS database (ours):** users, sessions, stores, members, domains, encrypted keys, themes, pages, sections, menus, sliders, media references, SEO.
- **AMS (source of truth for commerce):** products, categories, brands, stock, prices, orders, customers, payments status, images (once the upload API is confirmed).
- The browser never talks to AMS with the private key. Public-key reads may happen client-side (cart, search suggestions) exactly as the ported themes do today; everything needing the private key goes through our server.

## 2. Modules

| Module | Folder | Responsibility |
|---|---|---|
| auth | `features/auth` | register, login, logout, sessions, verify email, reset password |
| account | `features/account` *(new)* | profile, password change |
| stores | `features/stores` | store CRUD, membership, roles, `requireStore()` |
| domains | `features/domains` | subdomain, custom domains, TXT verify, primary, TLS ask |
| ams | `services/ams` | single server-only client: auth headers, normalisation, errors, cache |
| integrations | `features/integrations` *(rename of settings)* | AMS keys, payment gateways |
| themes | `themes/*`, `features/theme` | theme registry, gallery, activation, global design settings |
| pages | `features/pages` *(new)* | page CRUD, SEO, draft/publish, section list |
| widgets | `widgets/*` *(new)* | registry: schema + defaults + editor + renderer per widget |
| editor | `features/editor` | visual editor shell, preview bridge, device preview |
| sliders | `features/sliders` | slider CRUD (used by Slider widget) |
| media | `features/media` | upload (AMS when available), library |
| menus | `features/menus` *(new)* | header/footer menus |
| seo | `features/seo` *(new)* | store defaults, per-page, sitemap/robots |
| storefront | `features/storefront` | host resolution, `getStorefront()`, cache invalidation |
| commerce | `features/commerce` *(new)* | cart (client), checkout + order creation via AMS |

Dependency direction: `app → features → (services, prisma, lib)`. `widgets` depend on `services/ams` (server renderers) and `components/ui` (editors) but never on `features/*/server` of another feature except `storefront` context.

### 2.1 How the modules fit together

```
                         ┌──────────── auth ────────────┐
                         │ User, Session, AuthToken      │
                         └──────────────┬────────────────┘
                                        │ requireUser()
                         ┌──────────────▼────────────────┐
                         │ stores  (Tenant, StoreMember) │ requireStore(slug) → tenantId
                         └─┬──────┬──────┬──────┬────────┘
            ┌──────────────┘      │      │      └───────────────┐
            ▼                     ▼      ▼                      ▼
   integrations            domains   theme registry        content
   (AMS + payment keys)    (hosts)   + ThemeSettings       Page · Menu · Slider · Media
            │                 │       (design tokens)          │
            ▼                 │            │                   │ sections[] → widget instances
   services/ams ◄─────────────┼────────────┼──── widgets registry (schema · editor · render)
   (catalogue, orders,        │            │                   │
    media upload)             ▼            ▼                   ▼
                       ┌──────────────── storefront ────────────────┐
                       │ proxy: host → tenant → engine/theme         │
                       │ getStorefront() → page → design → widgets   │
                       └────────────────────────────────────────────┘
                                        ▲
                       editor (admin) ──┘ draft preview via signed token + PreviewBridge
```

Contracts between modules (the only things a module may import from another):

| Provider | Contract | Consumers |
|---|---|---|
| auth | `requireUser()`, `getCurrentUser()` | every admin page/action |
| stores | `requireStore(slug)` → `{ tenantId, role }`, `assertRole()` | all store-scoped features |
| integrations | `getAmsCredentials(tenantId)` (server only) | services/ams |
| services/ams | `amsForStore(tenantId)` → `catalog`, `orders`, `media` | widgets (render), commerce, admin lookups, media |
| theme registry | `getTheme(key)` → manifest (parts, design defaults, templates) | storefront, editor, gallery |
| theme settings | `getDesign(tenantId, key, mode)` | storefront root, editor |
| widgets | `widgetRegistry`, `PageContentSchema` | pages (validate), editor (forms), storefront (render) |
| pages | `getPage(tenantId, path, mode)`, `savePageDraft`, `publishPage` | storefront, editor |
| menus | `getMenu(tenantId, handle)` | theme Header/Footer parts |
| storefront | `getStorefront()`, `invalidateStore()`, `invalidateHosts()` | everything that changes public output |

### 2.2 Lifecycle of a store (end to end)

1. **Register / login** → session cookie.
2. **Create store** → `tenants` row, OWNER membership, free subdomain, default theme settings, system pages (home, shop, product, category, cart, checkout, contact) from the base theme's `templates`, `main` + `footer` menus.
3. **Connect AMS** → keys tested (`info/basic`), private key encrypted, `amsConnectedAt` set. Until then commerce widgets show an editor hint and the store shows "opening soon".
4. **Pick theme** → `theme_configs.themeKey`; `theme_settings` row created from that theme's design defaults.
5. **Design & build pages** → editor writes `draft` of `theme_settings` and `pages`; preview iframe renders drafts.
6. **Publish** → draft → published, `invalidateStore(tenantId)`.
7. **Connect domain** → TXT verified → host map invalidated → Caddy issues TLS on first request.
8. **Visitor** → host → tenant → published page → widgets fetch AMS (cached) → HTML streamed.
9. **Order** → cart (client) → checkout server action → AMS `checkout` / `guest-checkout` (+ SSLCommerz/bKash) → success page.

### 2.3 External dependencies

| Dependency | Status | Used for |
|---|---|---|
| PostgreSQL 17 (Prisma Postgres) | ✅ | CMS data |
| AMS API | ✅ keys / ⚠️ docs missing | commerce |
| SSLCommerz, bKash | ✅ code ported | payments |
| Email provider (SMTP or Resend) | ❌ needed | verification, reset |
| Redis | later | shared cache, rate limits on multiple instances |
| VPS + Caddy | later | custom-domain TLS |

New npm packages planned: `@dnd-kit/core` + `@dnd-kit/sortable` (drag & drop), `isomorphic-dompurify` or `sanitize-html` (rich text), `nodemailer` or `resend` (email), `ioredis` (later), `@playwright/test` (E2E). Already present and reused: `@reduxjs/toolkit`, `react-hook-form`, `zod`, `swiper`, `lucide-react`.

## 3. Request flow — storefront

1. `proxy.ts` reads `Host`. Admin host → admin routes. Otherwise `resolveHost(host)` (DB + in-memory TTL cache) → `{ tenantId, themeKey, engine }`.
2. `engine = "core"` → rewrite to `/s/<host>/<path>`; `engine = "legacy"` → `/t/<key>/<host>/<path>` (today's behaviour).
3. Core catch-all page: `getStorefront()` → `getPublishedPage(tenantId, path)` → theme manifest → render layout (header/footer from menus + theme settings) → render each enabled section → each widget's server renderer fetches its AMS data through `services/ams` with tenant-scoped cache keys.
4. Preview: `?__preview=<signed token>` swaps published → draft and injects `PreviewBridge`.

## 4. Request flow — admin

Server Components read through `features/*/server/queries.ts` after `requireUser()` / `requireStore(slug)`. Mutations are Server Actions validated with Zod, then `refresh()` and tenant cache invalidation. The editor is a client app (local state + autosave via Server Action), which is where RTK Query fits if needed (see §7).

## 5. Multi-tenant isolation

- Every store-owned table has `tenantId` (FK, cascade) and an index on it.
- Queries never take a raw `tenantId` from the client: actions take the store **slug** and resolve it through `requireStore(slug)` which checks membership.
- Child rows (section, menu item, slide) are always loaded with `where: { tenantId, … }` even when addressed by id.
- Cache keys/tags always start with `tenant:<id>`.
- Tests (P13): an automated isolation suite that logs in as user A and attempts every action against store B.

## 6. TypeScript strictness

The ported themes are not strict-null safe. Plan:
- Root `tsconfig.json` stays `strict: false` (so ported code still builds).
- New `tsconfig.strict.json` extends it with `strict: true` and `include`s only new/owned code: `src/features`, `src/widgets`, `src/services`, `src/lib`, `src/themes/core`, `src/themes/shared`, `src/app/(cms)`, `src/app/(store-core)`.
- `pnpm typecheck` runs both. No `any` in strict code (lint rule).
- Once strict is on for features, `.include()` in Prisma becomes usable there.

## 7. State management in the admin

The spec mentions RTK Query. In this App Router app most admin data is read in Server Components and written with Server Actions, which needs no client cache. Recommendation:
- Forms: React Hook Form + Zod (same schema shared with the Server Action).
- Editor (heavy client state, undo/redo, autosave): a Redux Toolkit slice — already a dependency.
- RTK Query only for client-side lookups in the editor (AMS product/category pickers through our own `/api/admin/ams/*` proxy routes).

## 8. Caching

| Data | Where | Key / tag | Invalidation |
|---|---|---|---|
| host → tenant | memory (15 s) + DB | `host:<hostname>` | domain/theme change |
| store context | Next data cache | `tenant:<id>` | settings save, publish |
| published page | Next data cache | `tenant:<id>:page:<slug>` | page publish |
| AMS lists | Next data cache (Redis later) | `tenant:<id>:ams:<endpoint>:<hash(params)>`, TTL 5–10 min | manual "refresh" button + AMS webhook if available |
| AMS product detail | same | `tenant:<id>:ams:product:<slug>` | TTL 2 min |

Redis is introduced only when running more than one app instance (P12–P13, VPS); the cache helper hides the backend.

## 9. Security

- scrypt passwords, hashed session tokens, `SameSite=Lax` httpOnly cookies, CSRF covered by Server Actions' origin check.
- Rate limiting (login, register, reset, AMS test, uploads): token bucket in memory → Redis later.
- AES-256-GCM for every owner secret; `ENCRYPTION_KEY` in env; key rotation via versioned ciphertext prefix.
- Upload validation: mime sniffing, size limit, no SVG.
- Rich text is sanitised on save and on render.
- Custom domains served only after TXT verification; TLS ask endpoint answers only for verified hosts.
- Roles: OWNER (everything), STAFF (content/design, no keys, domains, members, delete).

## 10. Responsive design

- **Admin:** shadcn sidebar collapses to an off-canvas sheet under `md`; tables become cards under `sm`; forms single column on phones.
- **Editor:** desktop = 3 panes (sections | preview | settings). Tablet = preview + one drawer. Phone = tabs (Sections / Preview / Settings). Device toggle (desktop 1280 / tablet 768 / mobile 375) resizes the iframe.
- **Storefront:** every responsive setting is a `{ desktop, tablet, mobile }` value compiled to CSS variables per breakpoint (see THEME_ARCHITECTURE.md §4).

## 11. Risks

| Risk | Mitigation |
|---|---|
| AMS API undocumented → wrong assumptions | Phase 3 starts by collecting the real endpoint list; no invented endpoints |
| AMS latency on every visitor | tenant-scoped data cache, parallel fetches per page, streaming with Suspense per section |
| Prisma 8 is a release candidate | pin version; keep queries in `features/*/server` so a swap is contained |
| Two theme systems (legacy + core) | legacy frozen; new features land in core only; migrate clients one by one |
| Large JSON page documents | Zod-validated, size-capped; sections stored per page, not per store |
| One tenant's broken config breaks render | each section rendered inside an error boundary; invalid config falls back to widget defaults |
