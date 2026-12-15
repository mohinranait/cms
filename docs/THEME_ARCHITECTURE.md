# Theme Architecture

## 1. Two engines, one direction

| | Legacy themes (today) | Core themes (new) |
|---|---|---|
| Examples | `basic`, `glossyglow` (ported from akaar-ecom-*) | `general`, `fashion`, `electronics`, `grocery`, `cosmetics` |
| Routes | own route tree `/t/<key>/[host]/…` per theme | one shared tree `/s/[host]/[[...path]]` |
| Pages | code; only home is section-based | every page is a `pages` row with sections |
| Design settings | a few colors | full design token set (§3) |
| Widgets | Custom section + shared sections | the same widget registry |
| TypeScript | non-strict | strict |

Legacy themes are **frozen**: they keep working for current clients, receive bug fixes and gain the shared widgets, but new features land in the core engine. Each client is moved to a core theme when its design is rebuilt there.

## 2. What a core theme is

A theme is a **code package** under `src/themes/core/<key>/` exporting a manifest. It contains no data access and no routes.

```ts
export const fashionTheme = defineTheme({
  key: "fashion",
  name: "Fashion",
  description: "Editorial layout with large imagery",
  preview: "/themes/fashion.webp",
  /** Default values for every design token (overrides the base defaults) */
  design: { colors: { primary: "#111111", … }, typography: { headingFont: "Playfair Display", … }, … },
  /** Component variants the theme provides; anything missing falls back to the base theme */
  parts: {
    Header:        FashionHeader,        // receives { menu, store, settings }
    Footer:        FashionFooter,
    ProductCard:   FashionProductCard,   // used by Products widget, PLP, related products
    CategoryCard:  FashionCategoryCard,
    ProductMain:   FashionProductMain,   // PDP main section
    CollectionMain, CartMain, CheckoutMain, ContactMain,
  },
  /** Extra widget variants, e.g. a fashion-only "lookbook" widget */
  widgets: [lookbookWidget],
  /** Sections a new store (or a newly created system page) starts with */
  templates: { home: [...], shop: [...], product: [...], about: [...] },
});
```

- **Base theme** (`themes/core/base`) implements every part; others override only what differs. That keeps five themes cheap.
- The registry `themes/core/index.ts` maps key → manifest. The gallery lists core + legacy themes.
- Theme switching changes `theme_configs.themeKey` only. Pages, menus, sliders, media are untouched; design settings are loaded from `theme_settings(tenantId, newKey)` — created from the theme's defaults if absent, so switching back restores the old customisation.

## 3. Design settings (global)

One Zod schema, `DesignSettings`, shared by all core themes:

```ts
const Responsive = <T extends z.ZodTypeAny>(t: T) =>
  z.object({ desktop: t, tablet: t.optional(), mobile: t.optional() });   // tablet/mobile inherit

DesignSettings = {
  colors: { primary, secondary, background, text, heading, button, buttonText, border, cardBackground, sale },
  typography: {
    headingFont, bodyFont,                         // from a curated Google Fonts list
    baseSize:      Responsive(number px),
    headingScale:  number,                         // h1..h6 derived
    headingWeight, bodyWeight, lineHeight, letterSpacing,
  },
  layout: {
    containerWidth: number px, contentWidth: number px,
    sectionSpacing: Responsive(number px),
    headerHeight:   Responsive(number px),
    footerSpacing:  number px,
  },
  shape: { radius, buttonRadius, cardRadius, borderWidth, shadow: "none"|"sm"|"md"|"lg" },
  buttons: { style: "solid"|"outline", uppercase: boolean },
  productCard: { imageRatio: "1/1"|"3/4"|"4/3", showVendor, showRating, quickAdd },
}
```

### Rendering tokens

Design settings are compiled **once per request** into CSS custom properties in the storefront root layout:

```css
:root { --color-primary: …; --font-heading: …; --container: 1280px; --section-gap: 64px; --radius: 8px; … }
@media (max-width: 1023px) { :root { --section-gap: 48px; … } }   /* tablet values */
@media (max-width: 767px)  { :root { --section-gap: 32px; … } }   /* mobile values */
```

Tailwind 4 `@theme inline` maps utilities to these variables (`bg-primary`, `font-heading`, `max-w-container`, `rounded-theme`), so theme components never contain hard-coded design values. Fonts load through `next/font/google` from a fixed allow-list (no arbitrary URLs).

## 4. Responsive model

- Breakpoints: **mobile < 768 px ≤ tablet < 1024 px ≤ desktop**.
- Any numeric or enum setting can be `Responsive`. In the editor such a field shows a device switcher (🖥 / tablet / 📱); values not set for tablet/mobile inherit from the larger size.
- Section-level and widget-level responsive values (columns, padding, visibility "hide on mobile") are compiled to scoped CSS variables on the section wrapper: `style={{ "--cols-d": 4, "--cols-t": 3, "--cols-m": 2 }}` + utility classes that read them. No JS breakpoint detection, so it is SSR-correct and cacheable.
- The editor's device toggle resizes the preview iframe to 1280 / 768 / 375 px.

## 5. Theme pages coverage

Every core theme provides (via `parts` + `templates`): header, footer, home, shop/collection (PLP), category, product (PDP), cart, checkout, order success, contact, about, 404, plus customer account pages (login via AMS OTP, orders, wishlist). Default sections for each come from `templates`; owners can add widgets above/below the fixed main section.

## 6. Planned themes

| Key | Character |
|---|---|
| `general` (= base) | Clean, neutral, works for any catalogue |
| `fashion` | Large imagery, serif headings, lookbook widget |
| `electronics` | Dense grid, specs on card, brand strip |
| `grocery` | Category-first, quick add, compact cards |
| `cosmetics` | Soft palette, rounded cards, reviews emphasis |

Visual design for each is done one at a time in the theme phase; `general` first since it is the fallback for all others.
