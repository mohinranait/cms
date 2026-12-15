# Development Roadmap

How to read each phase:
- **Goal**: what the phase achieves.
- **Build**: what we develop.
- **Depends on**: existing modules (with file paths) and earlier phases it needs.
- **Verify**: how we confirm the requirement is met. A phase is done only when every check passes.

Every phase must also pass these checks:
- `pnpm typecheck` (root + strict config) and `pnpm lint` are clean, and `pnpm build` succeeds.
- Every new or changed screen is tested in the browser at **1280 px, 768 px and 375 px**, with no horizontal scroll and every control usable.
- No regression: the existing stores `shikder` (glossyglow) and `demo-store` still render their home page, product page and cart, and the admin pages Home, Theme, Domains, Payments, Settings and Sliders still work.
- Every query on store data is scoped by `tenantId` obtained from `requireStore()`.

Legend: ✅ done · 🟡 partly done · ⬜ not started

```
P0 Foundation ─► P1 Auth ─► P2 Stores + responsive admin
                                  │
          P3 AMS service ◄────────┤
                │                 ▼
                │          P4 Data model (pages, theme_settings, menus)
                │                 │
                ├──────► P5 Theme engine (core + design tokens)
                │                 │
                └──────► P6 Widget registry ─► P7 Page builder / editor
                                                   │
                       ┌───────────────┬───────────┼────────────────┐
                       ▼               ▼           ▼                ▼
                 P8 Widgets+Media  P9 Menus+SEO  P10 Ecommerce   P12 Domains & publish
                                                   │
                                                   ▼
                                             P11 More themes ─► P13 Optimise & test
```

---

## P0 — Foundation hardening ✅ (2026-12-15; cache helper and lint rule moved to P3)

**Goal:** a safe base for strict, typed and cached new code without breaking the ported themes.

**Build**
- `tsconfig.strict.json` (strict: true) covering `src/features`, `src/services`, `src/lib`, `src/widgets`, `src/themes/core`, `src/app/(cms)`, `src/app/(store-core)`; `pnpm typecheck` runs both configs.
- ESLint `no-explicit-any` set to error for the strict folders.
- `lib/cache.ts`: `cached(key, tags, ttl, fn)` with tenant-scoped keys (Next data cache now, Redis adapter later).
- `lib/rate-limit.ts` (in-memory token bucket).

**Depends on:** `tsconfig.json`, `eslint.config.mjs` (`PORTED` list), `features/storefront/server/cache.ts` (`tenantTag`).

**Verify**
- `pnpm typecheck` passes for both configs. Adding an `any` in `src/features` makes lint fail.
- A unit check shows that two tenants with the same endpoint get different cache keys.

## P1 — Authentication & account ✅ (2026-12-15; real email needs `SMTP_URL`)

**Goal:** complete the account features the spec asks for.

**Build**
- `auth_tokens` table and `users.emailVerifiedAt`.
- Email service (`services/email`, provider chosen by env) with templates for verify and reset.
- Pages: `/forgot-password`, `/reset-password/[token]`, `/verify-email/[token]`. A "verify your email" banner in the admin.
- `/admin/account`: change name, email (needs re-verification) and password; log out all other sessions.
- Rate limits on login, register, forgot and reset.

**Depends on:** `features/auth/server/session.ts`, `lib/password.ts`, the `users` and `sessions` tables, P0 rate limiting. **External:** an email provider.

**Verify**
- Register sends a verification email (in dev it is logged to the console), and the link sets `emailVerifiedAt`.
- Forgot password sends a link valid for 1 hour and usable once. After a reset, the old sessions are revoked.
- The 6th failed login within a minute from one IP is rejected.
- Tokens are stored only as SHA-256 (checked in the DB).

## P2 — Stores & responsive admin shell ✅ (2026-12-15; store switcher stays in the sidebar, nav not yet regrouped)

**Goal:** full store information, role checks, and an admin panel that works on phones.

**Build**
- Tenant fields: description, contact email, contact phone, country, currency, timezone. Forms in `/admin/new` and Settings → General.
- `assertRole(store, "OWNER")` on keys, domains, payments and delete. STAFF can edit content only.
- Responsive shell:
  - the sidebar becomes an off-canvas `Sheet` below `md` (hamburger in the topbar);
  - a store switcher in the topbar;
  - tables become stacked cards below `sm`;
  - forms are single-column on phones;
  - sticky save bars.
- Admin navigation grouped as Dashboard · Online store (Themes, Pages, Navigation, Sliders, Media) · Settings (General, Domains, AMS, Payments, SEO).
- Loading, empty and error states (`loading.tsx`, `error.tsx`) for every admin route.

**Depends on:** `features/stores/*`, `components/layout/admin-sidebar.tsx`, `admin-topbar.tsx`, `config/admin-nav.ts`, `components/ui/sheet.tsx` / `sidebar.tsx`.

**Verify**
- At 375 px, every admin page works: the sidebar opens and closes, there is no horizontal scroll, and every form can be submitted.
- Creating a store with all fields saves them, and a duplicate slug gets an automatic suffix.
- A STAFF user gets 403 when changing AMS keys.
- User A opening `/admin/<B's store>` gets a 404.

## P3 — AMS service unification 🟡

**Goal:** one typed, cached, server-only gateway to AMS.

**Build**
- `services/ams/` with `client`, `errors`, `schemas` (Zod, lenient), `normalize`, `catalog`, `orders`, `media`, `sources` (`PRODUCT_SOURCES`) and `for-store` (`amsForStore(tenantId)`).
- Admin lookup routes: `/api/admin/[store]/ams/{categories,brands,products}`.
- A "Refresh store data" button that invalidates `tenant:<id>`.
- Move `themes/shared/ams.ts` onto the new client (legacy themes keep their own RTK Query calls).
- **First task of the phase:** collect the AMS documentation and fill in the UNKNOWN rows in AMS_API_INTEGRATION.md.

**Depends on:** `services/ams/client.ts`, `services/ams/connection.ts`, `features/stores/server/queries.ts#getAmsCredentials`, `lib/crypto.ts`, P0 cache.

**Verify**
- Each of the sources (all, new, best_selling, featured, flash_sale, most_loved, category, brand) returns normalised products for `shikder`.
- A wrong public key gives a typed `AmsError` and not a crash.
- No response sent to the browser contains the private key (checked with a grep over the network tab).
- A second identical request within the TTL makes no outbound call.

## P4 — Data model: pages, theme settings, menus ⬜

**Goal:** the database structure the dynamic CMS needs, with today's data migrated.

**Build**
- Contract changes from DATABASE_DESIGN.md: `pages`, `theme_settings`, `menus`, `widget_refs`, media columns. Apply with `db update` on dev.
- Feature query modules `features/pages/server/*`, `features/menus/server/*` and `features/theme/server/settings.ts`.
- A migration script (idempotent) that, for every store:
  - turns `theme_configs` into `theme_settings` plus a HOME page;
  - creates the system pages and the `main` / `footer` menus.
- A legacy adapter: `basic` and `glossyglow` read their home sections from `pages`. `selectThemeAction` stops resetting content.

**Depends on:** `src/prisma/contract.prisma`, `features/theme/document.ts` (`normalizeDocument`), `features/theme/server/actions.ts`, `features/stores/server/actions.ts` (store creation).

**Verify**
- After the migration, `shikder`'s home page looks identical (compared by screenshot before and after).
- Running the script twice changes nothing.
- A new store has 7 system pages and 2 menus.
- Switching `shikder` to `basic` and back to `glossyglow` restores the glossyglow customisation.

## P5 — Core theme engine & design settings ⬜

**Goal:** themes driven by configuration, with global design control including responsive values.

**Build**
- `themes/core/`: `defineTheme`, a registry, and the `base` (`general`) theme with Header, Footer, ProductCard, CategoryCard and the main parts.
- Core route `(store-core)/s/[host]/[[...path]]` with its own root layout. The proxy routes by engine.
- A `DesignSettings` Zod schema compiled to CSS variables with responsive media queries.
- A font allow-list loaded with `next/font`.
- Tailwind `@theme inline` mapping to the variables.
- A "Design" panel in the admin (colors, typography, layout, shape, buttons, product card) with desktop/tablet/mobile switches.
- The gallery lists core and legacy themes. Preview with a signed token as today.

**Depends on:** `src/proxy.ts`, `features/storefront/server/host-theme.ts`, `context.ts`, `features/theme/server/preview-token.ts`, `themes/shared/PreviewBridge.tsx`, `themes/shared/store-config*.ts`, P3 and P4.

**Verify**
- A store on `general` renders header, home and footer.
- Changing the primary colour or the heading font in the draft shows up in the preview but not on the live site until publish.
- Section spacing set to 64/48/32 shows those exact computed values at 1280/768/375.
- No hard-coded colour or font remains in `themes/core/base` (checked by grep for `#` hex values and `font-[`).

## P6 — Widget registry ⬜

**Goal:** one extensible widget system shared by every page and theme.

**Build**
- `src/widgets/`: `defineWidget`, `registry.ts`, a generated `WidgetInstance` union and `PageContentSchema`.
- A shared section wrapper (responsive padding, margin, background, visibility).
- A shared collection layout: grid or slider with responsive columns.
- Existing widgets ported to the registry: Text/Heading, Button, Products, Categories, Brands, Slider, Banner, Image with text.
- Each widget has a schema, defaults, an Editor, a Render component and refs.
- `PageRenderer` with an error boundary and a Suspense boundary per section.

**Depends on:** `themes/shared/sections/{custom,collection,content,slideshow}.tsx` (logic is reused), `features/theme/components/setting-field.tsx` (controls are reused), `features/sliders`, P3 (`amsForStore`, `PRODUCT_SOURCES`), P5 (theme parts).

**Verify**
- A test page holding every widget renders on both `general` and a legacy theme.
- Invalid config such as `columns: 99` is rejected on save with a field error.
- A corrupted section in the DB renders as its defaults and does not break the page.
- Adding a dummy widget needs only a new folder and one registry line, with no other file touched (checked in the diff).
- Products set to 4/3/2 columns shows those exact column counts at the three widths.

## P7 — Page builder & visual editor ⬜

**Goal:** owners build any page visually, on any device.

**Build**
- `/admin/[store]/pages`: list, create, edit title/slug/SEO, change status, delete (system pages cannot be deleted).
- Editor `/admin/[store]/pages/[id]/edit`:
  - section list with drag & drop, add, duplicate, enable/disable, rename and delete;
  - a widget picker;
  - Content and Style tabs with responsive controls;
  - iframe preview with click-to-select and a device toggle;
  - undo/redo, debounced autosave of the draft, Publish, Discard.
- Redux Toolkit `editorSlice`.
- Responsive layout: 3 panes at 1280 px or wider, drawers at 768–1279 px, tabs below 768 px.
- The old `/admin/[store]/editor` redirects to the home page's editor.

**Depends on:** `features/theme/components/theme-editor.tsx` and `blocks-editor.tsx` (UX patterns reused), `PreviewBridge`, P4 pages API, P6 registry. **New package:** `@dnd-kit`.

**Verify**
- Create an "About" page, add Text + Image with text + FAQ, reorder them by drag, publish: `/about` shows them in that order.
- Duplicate creates an independent copy (editing the copy leaves the original unchanged).
- Undo restores a deleted section.
- A disabled section is hidden for visitors.
- The full flow can be completed on a 375 px viewport.
- A draft change is not visible on the live URL before publish.

## P8 — Remaining widgets & media library ⬜

**Goal:** the full initial widget list from the spec, plus media management.

**Build**
- Widgets: FAQ, Cards, Image, Newsletter (AMS `newsletter`), Testimonials, Video. The Slider gains background colour, alignment, image position and an active toggle.
- Media library: grid, upload, alt text, search, and delete with a "used on …" warning (from `widget_refs`).
- Upload through AMS once the endpoint is confirmed; otherwise the existing DB storage is kept behind the same `media` service.

**Depends on:** P6, `features/media`, `features/sliders`, P3 `media`.

**Verify**
- Every widget saves, renders and respects its responsive settings.
- Uploading a 5 MB file or an SVG is rejected.
- Deleting media that is in use shows the pages that use it.
- A Newsletter submit reaches AMS (checked in the network log).

## P9 — Navigation menus & SEO ⬜

**Goal:** dynamic header and footer navigation, plus search-engine control.

**Build**
- Menus admin: a nested tree editor with drag & drop and a link picker (page, category, product or URL). Theme Header and Footer render the menus.
- Store SEO defaults (title template, description, OG image, favicon).
- Per-page SEO via `generateMetadata`.
- `sitemap.xml` (pages plus AMS categories and products) and `robots.txt` on the core engine.

**Depends on:** P4 menus table, P5 theme parts, P3 catalogue.

**Verify**
- Renaming a page's slug keeps its menu link working.
- View-source shows the right `<title>`, description and OG tags per page.
- The sitemap lists the published pages and excludes drafts.

## P10 — Core ecommerce pages ⬜

**Goal:** the complete shopping flow on the core engine.

**Build**
- PLP with category, brand and price filters, sort, search and pagination, all held in URL state.
- PDP with gallery, variants, related products and add to cart.
- Cart (a client store persisted in localStorage).
- Checkout as a server action:
  1. validate with Zod;
  2. call AMS `guest-checkout` or `checkout`;
  3. pay with SSLCommerz or bKash;
  4. show the success or fail page.
- Customer login via AMS OTP, orders and wishlist.
- Each page is a system page whose fixed main section is surrounded by owner widgets.

**Depends on:** P3 `orders` and the confirmed checkout payload, `features/payments`, the payment routes in the legacy themes (logic reused), P5 and P7.

**Verify**
- End to end on a test store: search → filter → PDP → cart → checkout → the order appears in AMS with the correct items and totals.
- The SSLCommerz sandbox payment succeeds, and the fail page handles a cancel.
- Double-clicking "Place order" creates one order.
- The whole flow is tested at 375 px.

## P11 — Additional themes ⬜

**Goal:** Fashion, Electronics, Grocery and Cosmetics themes.

**Build:** for each theme, part overrides, design defaults, templates and preview images. Done one theme at a time.

**Depends on:** P5 base theme, P6 widgets, P10 main parts.

**Verify**
- Switching between all 5 themes keeps pages, menus and sliders.
- Each theme passes the responsive check on home, PLP, PDP, cart and checkout.
- Lighthouse scores on mobile are 90 or higher for accessibility and 85 or higher for performance.

## P12 — Domains & publishing 🟡

**Goal:** stores go live safely.

**Build**
- Store publish toggle: unpublished stores show "opening soon" to visitors, but owners can still preview.
- Optional `ROOT/store/<slug>` path URLs.
- VPS deployment with Caddy on-demand TLS calling `/api/domains/check`.
- Domain status polling in the admin.

**Depends on:** `features/domains`, `app/api/domains/check`, `src/proxy.ts`. **External:** a VPS.

**Verify**
- A real test domain: add it → TXT verify → HTTPS works within a minute.
- An unverified domain gets no certificate.
- An unpublished store shows "opening soon" to visitors.

## P13 — Optimisation & testing ⬜

**Goal:** production readiness.

**Build**
- Redis cache and rate-limit adapters.
- AMS TTL tuning.
- An image optimisation `remotePatterns` policy.
- A tenant-isolation test suite (every action tried against a foreign store).
- Playwright E2E for the main journey.
- A security review (secrets, uploads, XSS in rich text, open redirects).

**Depends on:** all previous phases.

**Verify**
- The isolation suite passes, with 0 actions succeeding cross-tenant.
- The E2E suite is green.
- A cached home page TTFB is under 300 ms on the VPS.
- No AMS call happens on a cached page view (checked in the server logs).

---

## Blockers to resolve early

| Blocker | Blocks | Owner |
|---|---|---|
| AMS API documentation (upload, checkout payload, search, variants) | P3 completion, P8 media via AMS, P10 | Product owner |
| Email provider credentials | P1 | Product owner |
| VPS access | P12 TLS, P13 Redis | Product owner |

## Suggested start

P0 → P2 (responsive admin) can start immediately and have no blockers. P1 can be built with a console email transport and switched to the real provider later.
