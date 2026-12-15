# Project Requirements

Akaar CMS: a multi-tenant, Shopify-style ecommerce website builder. One Next.js app serves the admin panel and every client storefront. Commerce data comes from Amar Solution 360 (AMS); everything the store owner designs or writes lives in the CMS's own PostgreSQL.

Status legend: ✅ done and browser-tested · 🟡 partly done · ⬜ not started

## 1. Accounts and authentication

| Requirement | Status | Notes |
|---|---|---|
| Register, login, logout | ✅ | Own scrypt hashing + DB sessions (`features/auth`) |
| Secure session management | ✅ | Random token in httpOnly cookie, only SHA-256 stored |
| Forgot / reset password | ⬜ | Needs an email provider (SMTP or Resend) |
| Email verification | ⬜ | Same provider; soft-gate (banner) until verified |
| Account settings (name, email, password) | ⬜ | |
| Rate limiting on auth endpoints | ⬜ | |

## 2. Stores (multi-tenant)

| Requirement | Status | Notes |
|---|---|---|
| Create store, unique auto slug | ✅ | `/admin/new` |
| Multiple stores per user | ✅ | `store_members` (OWNER / STAFF) |
| Store fields: description, contact email/phone, country, currency, timezone | ⬜ | Add columns to `tenants` |
| Store isolation by `tenantId` | ✅ | Every query goes through `requireStore(slug)` |
| Roles (owner / staff) enforced per action | 🟡 | Model exists, only membership is checked |

## 3. Domains

| Requirement | Status | Notes |
|---|---|---|
| Free subdomain `<slug>.<root>` | ✅ | |
| Path URL `platform.com/store/<slug>` | ⬜ | Optional fallback for previews/sharing |
| Custom domain + TXT verification + DNS instructions | ✅ | |
| Primary domain selection, status | ✅ | |
| SSL (Caddy on-demand TLS ask endpoint) | 🟡 | Endpoint exists; VPS not set up |

## 4. AMS integration

| Requirement | Status | Notes |
|---|---|---|
| Base URL + public/private key, test before save | ✅ | Private key AES-256-GCM encrypted |
| Server-only AMS service with normalisation, errors, caching | 🟡 | Two clients exist (`services/ams`, `themes/shared/ams.ts`); unify |
| Products by source (all/new/best/featured/flash/category/brand) | 🟡 | Works in the Custom section's Products widget |
| Categories, brands | ✅ | |
| Order creation | 🟡 | Ported theme checkout; not tested end to end |
| Image upload via AMS | ⬜ | **Blocked: AMS upload endpoint unknown.** Today images are stored in our `media` table |

## 5. Themes

| Requirement | Status | Notes |
|---|---|---|
| Theme gallery, preview, select, apply | ✅ | `basic`, `glossyglow` |
| Theme switching keeps content | ⬜ | Today switching resets the document. Pages/menus/sliders must survive |
| Fashion / Electronics / Grocery / Cosmetics / General themes | ⬜ | New themes built on the core engine (see THEME_ARCHITECTURE.md) |
| Per-theme header, footer, PLP, PDP, cart, checkout, about, contact | 🟡 | Ported themes have them as code |

## 6. Customisation

| Requirement | Status |
|---|---|
| Colors (primary, secondary, bg, text, heading, button, border, card) | 🟡 a few colors |
| Typography (families, sizes, weights, line height, letter spacing) | ⬜ |
| Layout (container/content width, section spacing, header height) | ⬜ |
| Per-section spacing, border, radius, shadow, opacity | ⬜ |
| Responsive values (desktop / tablet / mobile) | 🟡 columns only |
| Draft / publish, live preview | ✅ |
| Device-size preview in editor | ⬜ |

## 7. Pages, sections, widgets

| Requirement | Status |
|---|---|
| Default pages (home, shop, PDP, cart, checkout, about, contact, privacy, terms) | 🟡 home only is section-based |
| Custom pages with slug, SEO, draft/published | ⬜ |
| Section add/delete/duplicate/reorder (drag & drop)/enable | 🟡 no drag & drop, no duplicate |
| Widgets: Slider, Products, Categories, Brands, Button, Heading | ✅ |
| Widgets: Banner, FAQ, Cards, Text, Image, Image+Text, Newsletter, Testimonials, Video | 🟡 some exist as sections, not widgets |
| Central widget registry (schema + editor + renderer + defaults) | 🟡 field-schema driven, no Zod |
| Navigation menus | ⬜ |
| SEO settings (store + page) | ⬜ |
| Media library | 🟡 upload only, no library UI |

## 8. Storefront and ecommerce

Product listing, PDP, category/brand filter, search, sort, cart, checkout, order success: 🟡 exist in the ported themes, driven by AMS; not yet on the core engine and not tested end to end.

## 9. Non-functional

- **Responsive:** admin panel, theme editor and every storefront must work at 360 px+ (phone), 768 px (tablet), 1280 px+ (desktop). Admin currently assumes desktop in places (editor especially).
- **TypeScript strict** for all new CMS code (ported themes stay non-strict, see SYSTEM_ARCHITECTURE.md §6).
- Store-scoped cache keys; never mix tenants.
- Private keys never reach the browser.
- Loading, empty and error states on every admin page.

## 10. Decisions needed from the product owner

1. **AMS endpoints:** the AMS API documentation (or backend repo) — especially image upload, brands, product source endpoints and order creation payload.
2. **Email provider** for verification and password reset (SMTP credentials or Resend).
3. **Theme strategy:** keep the two ported code themes as "legacy" and build new themes on the config-driven core engine (recommended), or rewrite the ported ones too.
4. **Hosting:** VPS (needed for custom-domain TLS with Caddy) vs Vercel.
5. **Redis:** start without it (Next.js data cache with tenant tags), add when we deploy on the VPS.
