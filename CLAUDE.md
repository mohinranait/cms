@AGENTS.md

# Akaar CMS

Multi-tenant, Shopify-style platform for the Akaar storefronts. One Next.js app serves the admin panel and every client store; the store is picked from the request hostname.

- **CMS data** (users, stores, domains, per-store keys, theme and page sections) lives in this app's own PostgreSQL database, accessed with Prisma 8.
- **Commerce data** (products, categories, cart/checkout, orders, customers) is NOT stored here. It comes from the AMS backend API, called with each store's own AMS keys.
- The panel has its own email + password login (no email verification, no auth library yet). A user registers, creates stores, pastes each store's AMS public/private keys into Settings, customizes the theme and connects a domain.

## Stack

Next.js 16 (App Router, Turbopack, Cache Components **off**), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (`base-nova`, built on Base UI: use the `render` prop, not `asChild`), Prisma 8 (`@prisma/orm-postgres`, a release candidate), zod 4, next-intl (storefront only). Package manager: pnpm.

## Commands

- `pnpm dev` (port 3000) / `pnpm build` / `pnpm start`
- `pnpm lint`, `pnpm typecheck`
- `pnpm db:emit`: regenerate `src/prisma/contract.json` + `contract.d.ts` after editing the contract (also runs on `prebuild`)
- `pnpm prisma db update` (dev database) / `pnpm prisma migration plan` + `db migrate` (production): apply the contract to the database (see the Prisma 8 skill below)
- `npx shadcn@latest add <component>`: add a UI component into `src/components/ui`

Local development: the admin panel is `http://localhost:3000/admin`; a store is `http://<slug>.localhost:3000` (browsers resolve `*.localhost` to 127.0.0.1). `ROOT_DOMAIN` in `.env` must match the host and port you use.

## Hosts and routing (`src/proxy.ts`, `features/storefront/hosts.ts`)

- `ROOT_DOMAIN` (and `www.`/`admin.` of it) is the **admin host**: `/admin`, `/login`, `/register`, `/api/domains/check`. `/` redirects to `/admin`.
- `<slug>.<ROOT_DOMAIN>` is a store's free subdomain. Any other host is a custom domain from the `domains` table, served only after DNS (TXT) verification.
- On a store host the proxy looks up the store's theme (`themeKeyForHost`, DB + 15 s in-memory cache) and rewrites `/<path>` to `/t/<theme>/<host>/<path>`, setting the `x-akaar-store-host` header. Each theme has its own route tree and root layout: `src/app/(store-<theme>)/t/<theme>/[host]/` (pages, `/api/payments/*`, sitemap, robots). A store without a theme gets `src/app/(store-none)/t/none/[host]` ("opening soon").
- `getStorefront()` (`features/storefront/server/context.ts`) resolves the current store (tenant, decrypted AMS and payment keys, theme). It is cached per tenant with `unstable_cache`; call `invalidateStore(tenantId)` / `invalidateHosts()` (`features/storefront/server/cache.ts`) after changing settings, theme or domains.

## Themes (`src/themes/`)

- A theme is code: `src/themes/<key>/` plus its route tree. Themes: `basic` (from `../akaar-ecom-basic`, `@basic/*`) and `glossyglow` (from `../akaar-ecom-glossyglow`, `@glossyglow/*`). Registry: `src/themes/index.ts` (schemas) and `src/themes/keys.ts` (keys, used by the proxy).
- `src/themes/shared/`: code every theme uses: store config (`store-config.ts`, `store-config-client.tsx`), `navigation.tsx`, next-intl `i18n.ts` + `messages/`, `theme-colors.ts`, `PreviewBridge.tsx`.
- A new store has no theme. The owner picks one on `/admin/[store]/theme` (gallery with Preview, using the store's own data). Switching themes resets the document to the new theme's defaults (`selectThemeAction`).
- `schema.ts` describes the theme for the editor (global settings and section types with their fields) and has no React components. `sections/index.tsx` renders sections. Section field types are in `features/theme/types.ts`.
- A store's theme is one JSON document (`ThemeDocument`: `settings` + `home` sections) stored twice in `theme_configs`: `draft` (editor) and `published` (visitors). Always pass stored JSON through `normalizeDocument()`.
- Preview tokens (`features/theme/server/preview-token.ts`): `<tenantId>.<exp>.<theme|->.<hmac>`. The editor iframe uses one without a theme (shows the draft); the gallery uses one with a theme (shows that theme's defaults). The proxy routes by the token's theme hint without verifying it; the page verifies it.
- Editor: `/admin/[store]/editor` shows the store in an iframe with `?__preview=<signed token>`; the proxy forwards the token and the store renders the draft. `PreviewBridge` in the iframe and the editor talk with `postMessage` (`akaar:select`, `akaar:focus`, `akaar:ready`).
- Content rule: products, categories, brands, banners/sliders, flash sales and orders come from AMS. Everything the owner writes in the editor (section titles, subtitles, button texts/links, images, own slides) is stored in the theme document in the CMS database.
- Text fields of AMS sections default to `""` with a `placeholder`; empty means "use the theme's default/translated text". Components take a `text?: SectionText` prop and read it with `sectionText(text, key, fallback)` (`themes/shared/section-text.ts`).
- Blocks (Shopify-style repeatable items): a section schema can declare `blocks` + `maxBlocks`; instances carry `blocks: [{ id, type, settings }]`. Edited with `features/theme/components/blocks-editor.tsx`.
- Custom section (`themes/shared/sections/custom.tsx`): built from widgets (blocks) Heading, Products (AMS source: latest/best selling/featured/flash sale/most loved/category/all; grid or slider; columns), Categories and Brands (grid, slider or auto-scroll), Slider (a slider from Admin → Sliders) and Button. Product cards come from the active theme (`ThemeParts.ProductCard`); AMS reads go through `themes/shared/ams.ts`.
- Sliders (`features/sliders`, table `sliders`, slides as JSON): CRUD under `/admin/[store]/sliders`. Widgets pick them with a `reference` field (`resource: "slider"`); `reference` options (sliders from the DB, categories from AMS) are loaded by the editor page (`features/theme/server/references.ts`).
- Shared content sections every theme offers (Slideshow, Image banner, Image with text, Rich text): `themes/shared/sections/` (schemas + renderers). Each theme appends `sharedSectionSchemas` to its sections and falls back to `renderSharedSection()`.
- Images: `image` fields upload through `uploadMediaAction` (`features/media`) into the `media` table (bytea, ≤3 MB, no SVG) and are served by `GET /media/<id>` on the admin host.
- To add a section: add it to `schema.ts` (fields + defaults) and a renderer in `sections/index.tsx`.
- To add a theme (port another akaar-ecom-* project): copy its code to `src/themes/<key>/` (rewrite `@/` imports to `@<key>/`, add the tsconfig path) and its `app/[locale]` pages to `src/app/(store-<key>)/t/<key>/[host]/`; replace every `process.env` with the store config (see the rules below); drop the `[locale]` param; write `styles.css` (Tailwind 4 + `@config`), `schema.ts`, `sections/index.tsx` and a root layout with `StoreConfigProvider` and `PreviewBridge`; register it in `themes/index.ts` and `themes/keys.ts`; add its folders to `PORTED` in `eslint.config.mjs`.

### Theme code rules (ported template)

- No `process.env` in theme code. Server code reads the store with `getStorefront()` / `themeSetting()` from `@/themes/shared/store-config`; client code uses `useStoreConfig()` / `useThemeSetting()` from `@/themes/shared/store-config-client`. RTK Query and axios read the AMS base URL and public key from the store config.
- Never expose `store.ams.privateKey` or payment secrets to client code.
- Locale comes from the `NEXT_LOCALE` cookie (no `[locale]` URL segment). Use `useLocale()` / `getLocale()` from next-intl and `Link` / `useRouter` from `@/themes/shared/navigation`.
- Styles: `src/themes/<key>/styles.css` (Tailwind 4 loading the template's v3 config via `@config`, plus v3 compatibility rules). Glossy Glow sets `--color-primary` on `<body>`, so its CSS pins Tailwind's own `primary` with `@theme inline`.
- The ported code is not strict-null-safe: `tsconfig.json` has `strict: false` and lint relaxes some rules for the folders in `PORTED` (`eslint.config.mjs`).

## Prisma 8

Prisma 8 is NOT Prisma 7: no `schema.prisma`, no `@prisma/client`, no `prisma generate`. Before touching the contract, queries or migrations, read `node_modules/@prisma/orm-postgres/skills/prisma-8/SKILL.md` and the reference it routes to.

- Contract source: `src/prisma/contract.prisma` (first line must stay `// use prisma-8`). Never hand-edit `contract.json` / `contract.d.ts`.
- Client: `db` from `@/prisma/db` (server only). Models are addressed by namespace: `db.orm.public.Tenant`.
- Don't use `.include(...)`: its types need `strictNullChecks`, which is off. Query related rows separately.
- JSON columns take plain types: use `type` aliases, not `interface`s, for values stored in `Json` fields.
- IDs: `id Uuid @id @onCreate(uuid(7))`. Timestamps via the `+Timestamps` mixin. Enum defaults use the member name: `@default(ACTIVE)`.
- Never reset or drop a database to fix a migration problem.

## Admin panel rules

- Admin pages keep a static header and render data in an async inner component behind `<Suspense>`.
- After a mutation, call `refresh()` from `next/cache` in the Server Action.
- Auth: `requireUser()` (`features/auth/server/session.ts`) and `requireStore(slug)` (`features/stores/server/queries.ts`) in pages and in every Server Action. `src/proxy.ts` only does an optimistic cookie check.
- Secrets typed by store owners (AMS private key, payment passwords) are encrypted with `encrypt()` from `lib/crypto.ts` and never sent back to the browser; forms show "(saved)" and a blank field keeps the stored value.
- shadcn here is Base UI: `<Button nativeButton={false} render={<Link href=… />}>` for link buttons.

## Routes

- `(cms)` root layout: `/login`, `/register`, `/admin`, `/admin/new`, `/admin/[store]/…` (sidebar: Home, Theme, Domains, Payments, Settings; links in `config/admin-nav.ts`), `/admin/[store]/editor` (full screen, `(editor)` group), `/api/domains/check` (Caddy on-demand TLS "ask" endpoint).
- `(store-<theme>)` root layouts: `/t/<theme>/[host]/…`, the storefront of each theme (home, products, categories, cart/checkout, customer dashboard, CMS pages, blogs, payments API, sitemap, robots).

## Folder structure

```
src/
├── app/
│   ├── (cms)/                 Admin panel + auth (shadcn styles)
│   ├── (store-<theme>)/t/<theme>/[host]/   Storefront pages per theme
│   └── api/                   Admin-host route handlers
├── features/<domain>/         auth, stores, theme, domains, payments, storefront
│   ├── components/  server/queries.ts  server/actions.ts  schemas.ts  types.ts
├── themes/                    Code themes (basic, glossyglow), shared/, registry
├── components/                ui/ (shadcn), layout/, forms/
├── services/ams/              AMS API client used by the admin
├── prisma/                    Contract, emitted artefacts, db client
├── lib/                       env, crypto, password, form-state, utils
└── config/                    site, admin nav
```

- Pages in `app/` stay thin; put logic in `features/`.
- Database access only from `features/*/server/*` (all files there import `"server-only"`).
- Environment variables are read through `@/lib/env` (zod-validated). Only infrastructure secrets go in `.env`; per-store settings belong in the database.
