# Database Design

PostgreSQL 17 (Prisma Postgres), Prisma 8 contract in `src/prisma/contract.prisma`. Commerce data is **not** stored here.

## 1. Principles

- **Relational** where we need CRUD lists, uniqueness, lookups or integrity: users, stores, members, domains, pages, menus, sliders, media, tokens.
- **JSON (jsonb) + Zod** where the shape depends on the theme or widget and is always read/written as a whole: design settings, a page's sections + widgets, menu trees, slides.
- Every store-owned row has `tenantId` → `tenants.id` with `onDelete: Cascade` and `@@index([tenantId])`.
- Draft / published live side by side in the same row (`draft`, `published` jsonb). Publishing = copy draft → published in one statement. No separate history table yet (add `page_revisions` later if needed).
- Stored JSON is always passed through its Zod schema's `parse` with defaults (forward-compatible when we add fields).

### Why sections are JSON inside the page (and not a `sections` table)

The spec suggests `Section` and `Widget` tables. We recommend storing sections as an ordered JSON array on the page because:
1. Draft/publish must swap the *whole* layout atomically. With rows it needs two copies of every section/widget row and a multi-table copy.
2. Reorder, duplicate and undo are array operations in the editor; with rows every drag is N updates.
3. Widget config is polymorphic (discriminated union) — a column per widget type does not fit; it would be JSON anyway.
4. A page is always loaded whole for rendering.
Indexes on `page_id`, `section_id`, `widget_type` are still possible via generated columns/GIN if we ever need "which pages use slider X" (we will keep a small `widget_refs` lookup instead, see §3.9).

## 2. Entity overview

```
User ─< Session
User ─< StoreMember >─ Tenant
User ─< AuthToken                         (verify email, reset password)
Tenant ─1 TenantSettings                  (AMS + payment keys, encrypted)
Tenant ─< Domain
Tenant ─1 ThemeConfig                     (active theme key)
Tenant ─< ThemeSettings                   (one row per theme ever used: draft/published design JSON)
Tenant ─< Page                            (draft/published sections JSON, SEO)
Tenant ─< Menu                            (items tree JSON)
Tenant ─< Slider                          (slides JSON)
Tenant ─< Media
Tenant ─< WidgetRef                       (which page uses which slider/media — for safe delete)
```

## 3. Models

Existing models are kept; changes are marked **NEW** / **CHANGED**.

### 3.1 Users & auth

```prisma
model User {
  id              Uuid      @id @onCreate(uuid(7))
  email           String    @unique
  name            String
  passwordHash    String
  emailVerifiedAt DateTime?            // NEW
  sessions        Session[]
  memberships     StoreMember[]
  tokens          AuthToken[]          // NEW
  +Timestamps
  @@map("users")
}

enum AuthTokenPurpose {                 // NEW
  @@type("pg/text@1")
  VERIFY_EMAIL   = "verify_email"
  RESET_PASSWORD = "reset_password"
}

/// NEW. One-time link token; only its SHA-256 is stored.
model AuthToken {
  id        String           @id        // sha256(token)
  userId    Uuid
  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  purpose   AuthTokenPurpose
  expiresAt DateTime
  usedAt    DateTime?
  createdAt temporal.CreatedAt
  @@index([userId])
  @@map("auth_tokens")
}
```
`Session`, `StoreMember` (OWNER / STAFF) unchanged.

### 3.2 Stores — CHANGED

```prisma
model Tenant {
  id           Uuid         @id @onCreate(uuid(7))
  slug         String       @unique
  name         String
  description  String       @default("")   // NEW
  contactEmail String       @default("")   // NEW
  contactPhone String       @default("")   // NEW
  country      String       @default("BD") // NEW ISO-3166 alpha-2
  currency     String       @default("BDT")// NEW ISO-4217
  timezone     String       @default("Asia/Dhaka") // NEW IANA
  status       TenantStatus @default(ACTIVE)
  /// NEW. Store-wide SEO defaults, Zod: StoreSeo
  seo          Json(storage: jsonb)
  publishedAt  DateTime?    // NEW. null = "opening soon" page
  ...relations
  +Timestamps
  @@map("tenants")
}
```
`TenantSettings` (AMS + payments) unchanged; `amsBaseUrl` stays per store.

### 3.3 Domains — unchanged

`hostname @unique`, `isPrimary`, `verificationToken`, `verifiedAt`, `@@index([tenantId])`.

### 3.4 Themes — CHANGED

```prisma
/// Active theme of a store (one row per store).
model ThemeConfig {
  tenantId    Uuid   @id
  themeKey    String           // "basic" | "glossyglow" | "fashion" | …
  // draft/published move to ThemeSettings; kept until migrated
  +Timestamps
  @@map("theme_configs")
}

/// NEW. Design settings of one theme for one store. Kept when the store
/// switches theme, so switching back restores the customisation.
model ThemeSettings {
  id          Uuid   @id @onCreate(uuid(7))
  tenantId    Uuid
  themeKey    String
  /// Zod: DesignSettings (colors, typography, layout, responsive values)
  draft       Json(storage: jsonb)
  published   Json(storage: jsonb)
  publishedAt DateTime?
  +Timestamps
  @@unique([tenantId, themeKey])
  @@map("theme_settings")
}
```
Themes themselves are **code** (registry), not rows — no `Theme` table. A theme is identified by `themeKey`. (If a marketplace of themes is needed later, add a `themes` catalogue table.)

### 3.5 Pages — NEW

```prisma
enum PageKind {
  @@type("pg/text@1")
  HOME = "home"; SHOP = "shop"; PRODUCT = "product"; CATEGORY = "category"
  CART = "cart"; CHECKOUT = "checkout"; CONTACT = "contact"; CUSTOM = "custom"
}

model Page {
  id             Uuid      @id @onCreate(uuid(7))
  tenantId       Uuid
  kind           PageKind  @default(CUSTOM)
  title          String
  /// "" for home, "about", "privacy-policy"; unique per store
  slug           String
  seoTitle       String    @default("")
  seoDescription String    @default("")
  seoImage       String    @default("")
  status         PageStatus @default(DRAFT)   // DRAFT | PUBLISHED
  /// Zod: PageContent = { sections: SectionInstance[] }
  draft          Json(storage: jsonb)
  published      Json(storage: jsonb)
  publishedAt    DateTime?
  +Timestamps
  @@unique([tenantId, slug])
  @@index([tenantId, kind])
  @@map("pages")
}
```
- System pages (home, shop, product, category, cart, checkout, contact) are created with the store and cannot be deleted; their `slug` is fixed. For product/category/cart/checkout pages the sections wrap a theme-provided "main" section (e.g. product details) that cannot be removed, plus any widgets above/below it — exactly Shopify's template model.
- Custom pages (about, privacy, terms, landing…) are free.
- Pages are **theme-independent**: switching theme keeps them. A widget the new theme styles differently still renders, because widgets are shared (see PAGE_BUILDER_ARCHITECTURE.md).

### 3.6 Menus — NEW

```prisma
model Menu {
  id       Uuid   @id @onCreate(uuid(7))
  tenantId Uuid
  /// "main", "footer", or custom handle; unique per store
  handle   String
  name     String
  /// Zod: MenuItem[] tree { id, label, link: LinkTarget, children }
  items    Json(storage: jsonb)
  +Timestamps
  @@unique([tenantId, handle])
  @@map("menus")
}
```
`LinkTarget` = `{ type: "page", pageId } | { type: "category", slug } | { type: "product", slug } | { type: "url", href }`, resolved at render time so renaming a page slug does not break menus.

### 3.7 Sliders — unchanged (slides JSON gains `bgColor`, `align`, `imagePosition`, `active`)

### 3.8 Media — CHANGED

```prisma
model Media {
  id         Uuid    @id @onCreate(uuid(7))
  tenantId   Uuid
  filename   String
  mimeType   String
  size       Int
  width      Int?            // NEW
  height     Int?            // NEW
  alt        String @default("")  // NEW
  /// NEW. Where the file lives: "ams" (url + amsMediaId) or "db" (data)
  storage    String @default("db")
  url        String @default("")  // NEW. AMS URL when storage = ams
  amsMediaId String?          // NEW
  data       Bytes?           // CHANGED: nullable, only for storage = db
  createdAt  temporal.CreatedAt
  @@index([tenantId, createdAt])
  @@map("media")
}
```
Once the AMS upload endpoint is confirmed, new uploads go to AMS and `data` stays null; existing `db` rows keep working.

### 3.9 Widget references — NEW (small)

```prisma
/// Rebuilt on every page save: lets us warn "this slider is used on Home".
model WidgetRef {
  tenantId Uuid
  pageId   Uuid
  kind     String   // "slider" | "media" | "menu"
  refId    String
  @@id([pageId, kind, refId])
  @@index([tenantId, kind, refId])
  @@map("widget_refs")
}
```

## 4. Indexes summary

| Table | Index |
|---|---|
| tenants | `slug` unique |
| domains | `hostname` unique, `tenantId` |
| store_members | `(tenantId, userId)` unique, `userId` |
| theme_settings | `(tenantId, themeKey)` unique |
| pages | `(tenantId, slug)` unique, `(tenantId, kind)` |
| menus | `(tenantId, handle)` unique |
| sliders, media | `tenantId` (+ `createdAt` for media) |
| widget_refs | `(tenantId, kind, refId)` |
| sessions, auth_tokens | `userId` |

## 5. Migration from today's data

1. Add new columns/tables (all additive, defaults set) → `pnpm prisma db update` on dev, `migration plan` + `db migrate` on prod.
2. Script: for each `theme_configs` row create `theme_settings(tenantId, themeKey, draft.settings, published.settings)` and a `pages` HOME row with `draft.home` / `published.home` as sections.
3. Create default system pages + `main`/`footer` menus for every store.
4. Legacy themes read home sections from `pages` instead of `theme_configs` (one adapter function).
5. After verification, drop `theme_configs.draft/published`.

No data is deleted and no database reset is involved.
