# Page Builder Architecture

## 1. Data model

```ts
// pages.draft / pages.published (jsonb), validated by Zod
type PageContent = { sections: SectionInstance[] };

type SectionInstance = {
  id: string;                 // nanoid, stable across draft/publish
  enabled: boolean;
  name?: string;              // label in the editor sidebar
  style: SectionStyle;        // layout/design of the wrapper
  widget: WidgetInstance;     // exactly one widget per section
};

type SectionStyle = {
  width: "container" | "full" | "narrow";
  background: { color?: string; image?: string; overlay?: number };
  padding: Responsive<{ top: number; bottom: number; left: number; right: number }>;
  margin:  Responsive<{ top: number; bottom: number }>;
  gap?: Responsive<number>;
  radius?: number; borderWidth?: number; borderColor?: string; shadow?: ShadowToken; opacity?: number;
  visibility: { desktop: boolean; tablet: boolean; mobile: boolean };
};

// discriminated union generated from the registry
type WidgetInstance =
  | { type: "slider";   config: SliderConfig }
  | { type: "products"; config: ProductsConfig }
  | { type: "categories"; config: CategoriesConfig }
  | …;
```

"Section = layout box, widget = content" matches the spec (each section selects a widget). Widgets that need several items (slides, FAQ entries, cards, testimonials) hold them as an array inside their own config.

## 2. Widget registry

```
src/widgets/
  registry.ts            all widgets, typed map type → WidgetDefinition
  define-widget.ts       defineWidget() helper
  _shared/               responsive grid/slider layout, section wrapper, editor controls
  products/
    schema.ts            Zod config schema + defaults   (isomorphic)
    editor.tsx           admin form (client, RHF + zodResolver)
    render.tsx           storefront renderer (server component)
    index.ts             defineWidget({...})
  slider/ categories/ brands/ banner/ faq/ cards/ button/ text/ image/
  image-text/ newsletter/ testimonials/ video/
```

```ts
interface WidgetDefinition<C> {
  type: string;
  name: string;
  icon: LucideIcon;
  category: "commerce" | "media" | "content" | "marketing";
  schema: z.ZodType<C>;          // validates on save, parses with defaults on read
  defaults: C;
  Editor: ComponentType<{ value: C; onChange(v: C): void; store: EditorStoreCtx }>;
  Render: ComponentType<{ config: C; ctx: RenderCtx }>;   // async server component allowed
  /** ids of sliders/media/menus it references, for widget_refs */
  refs?(c: C): { kind: string; id: string }[];
}
```

- The page renderer does `registry[w.type].Render` — no switch statements, no per-page renderers.
- Adding a widget = new folder + one line in `registry.ts`. Nothing else changes.
- Themes can **restyle** a widget (via `parts.ProductCard` etc. and CSS tokens) or **add** widgets (`theme.widgets`), but cannot change a shared widget's config schema — so pages survive theme switches.
- Unknown widget type (e.g. a theme-only widget after switching) renders nothing for visitors and a "not available in this theme" hint in the editor; the data is kept.

## 3. Widget specs (initial set)

| Widget | Data source | Key config |
|---|---|---|
| Slider | `sliders` table (pick existing or edit inline) | slides (image, mobile image, title, description, button text/url, bg color, align, image position, active, order), autoplay, speed, arrows, dots, loop, height (responsive) |
| Products | AMS via `PRODUCT_SOURCES` | title, description, source (+category/brand), limit, sort, layout grid/slider, columns {d,t,m}, show image/name/price/sale price/rating/add-to-cart/wishlist/quick-view, image ratio, card style; slider: slidesPerView {d,t,m}, autoplay, speed, arrows, dots, loop |
| Categories | AMS | source (all/popular/selected), selected ids, layout, columns, show image/name, card shape |
| Brands | AMS | all/selected, layout, columns, logo size, show name |
| Banner | CMS | image (+mobile), heading, text, buttons, overlay, height, link |
| FAQ | CMS | title, items[{q, a}], accordion/open style |
| Cards | CMS | items[{icon/image, title, text, link}], columns |
| Button | CMS | label, link, style, size, align |
| Text | CMS | rich text (sanitised), align, max width |
| Image | CMS | image, alt, link, ratio, fit |
| Image with text | CMS | image, position left/right, heading, text, button |
| Newsletter | AMS `POST newsletter` | heading, text, placeholder, button text |
| Testimonials | CMS | items[{quote, name, role, avatar, rating}], layout |
| Video | CMS | YouTube/Vimeo/mp4 URL, poster, autoplay/muted/loop, ratio |

Shared layout helper `_shared/collection-layout.tsx` gives Products/Categories/Brands/Cards/Testimonials the same grid ⇄ slider behaviour and responsive columns (already exists as `themes/shared/sections/collection.tsx`; it moves here).

## 4. Rendering pipeline (storefront)

```
page.tsx (/s/[host]/[[...path]])
  store   = await getStorefront()                         // cached per tenant
  page    = await getPage(store.tenantId, path, preview)  // published or draft
  theme   = coreThemes[store.themeKey]
  design  = await getDesign(store.tenantId, theme.key, preview)
  <ThemeRoot design={design} theme={theme}>               // CSS variables, fonts
    <theme.parts.Header menu=… />
    {page.sections.filter(visible).map(s =>
      <SectionWrapper key={s.id} style={s.style} id={s.id}>      // data-section-id for click-to-select
        <ErrorBoundary fallback={…}>
          <Suspense fallback={<WidgetSkeleton type={s.widget.type} />}>
            <Widget instance={s.widget} ctx={ctx} />
    <theme.parts.Footer menu=… />
```

- System pages (product, category, cart, checkout) insert the theme's main part at the position of their fixed `main` section.
- Each widget suspends independently → AMS latency of one widget does not block the page (streaming).
- `generateMetadata` uses the page's SEO fields, falling back to store SEO defaults.

## 5. Editor

```
/admin/[store]/pages                 list, create, rename, slug, SEO, status, delete
/admin/[store]/pages/[id]/edit       visual editor (full screen)
/admin/[store]/design                global design settings (also inside the editor)
```

Editor layout:
- **Left:** section list — drag & drop reorder (`@dnd-kit/sortable`), add (widget picker grouped by category), duplicate, enable/disable, delete, rename.
- **Center:** iframe preview of the draft, device toggle 1280 / 768 / 375, click a section to select it (existing `PreviewBridge` + `data-section-id`).
- **Right:** tabs "Content" (widget `Editor`) and "Style" (generic `SectionStyle` editor with responsive controls).
- **Top bar:** page switcher, undo/redo, save status, Preview in new tab, Publish.
- **State:** Redux Toolkit slice `editorSlice { page, selectedId, history }`; autosave draft (debounced 800 ms) through a Server Action that runs Zod validation; the iframe refreshes via `postMessage("akaar:reload")` (or patches the edited section in place for text changes).
- **Responsive editor:** ≥1280 px three panes; 768–1279 px preview + left/right panels as drawers; < 768 px tabs Sections / Preview / Settings.

## 6. Validation and safety

- Save: `PageContentSchema.parse()` — every widget config validated by its own schema via the discriminated union; invalid input returns field errors to the editor.
- Read: `safeParse` per section; a section that fails falls back to `defaults` and logs, so one bad section never breaks a page.
- Limits: max 60 sections per page, max 200 KB JSON per page.
- Rich text sanitised with an allow-list on save and render.
- Links are validated (`/path`, `https://…`, `mailto:`, `tel:`), no `javascript:`.
