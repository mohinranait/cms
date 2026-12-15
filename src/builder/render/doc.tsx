import { Suspense, type ReactNode } from "react";
import { resolveSettings, str } from "../fields";
import { fieldsOf } from "../document";
import { getWidget } from "../widgets/defs";
import type { ColumnNode, DocScope, PageDoc, PageKind, RowNode, SectionNode, WidgetNode } from "../types";
import type { BuilderSite } from "../server/site";
import type { Product } from "../commerce";
import { WidgetBoundary } from "../client/widget-boundary";
import { WIDGET_RENDERERS } from "./widgets";

/** Everything a widget may need while rendering. */
export type RenderCtx = {
  site: BuilderSite;
  scope: DocScope;
  pageKind: PageKind | "header" | "footer";
  /** Product of a product details page */
  product?: Product | null;
  /** Category slug of a category page */
  categorySlug?: string;
  searchParams?: Record<string, string | undefined>;
};

const editAttrs = (ctx: RenderCtx, kind: string, id: string) =>
  ctx.site.edit ? { "data-b-id": id, "data-b-kind": kind, "data-b-scope": ctx.scope } : {};

export function EditorHint({ children }: { children: ReactNode }) {
  return <div className="b-hint">{children}</div>;
}

function Widget({ node, ctx }: { node: WidgetNode; ctx: RenderCtx }) {
  const def = getWidget(node.type);
  const Render = WIDGET_RENDERERS[node.type];
  if (!def || !Render) return ctx.site.edit ? <EditorHint>Unknown widget “{node.type}”</EditorHint> : null;
  const s = resolveSettings(node.settings, fieldsOf("widget", node.type));
  const cssId = str(s.cssId);
  return (
    <div className={`b-widget b-${node.id} w-${node.type}`} id={cssId || undefined} {...editAttrs(ctx, "widget", node.id)}>
      <WidgetBoundary edit={ctx.site.edit} name={def.name}>
        <Suspense fallback={<div className="b-skeleton" />}>
          <Render node={node} s={s} ctx={ctx} />
        </Suspense>
      </WidgetBoundary>
    </div>
  );
}

function Column({ node, ctx }: { node: ColumnNode; ctx: RenderCtx }) {
  const s = resolveSettings(node.settings, fieldsOf("column"));
  const cssId = str(s.cssId);
  return (
    <div className={`b-col b-${node.id}${s.direction === "row" ? " b-dir-row" : ""}`} id={cssId || undefined} {...editAttrs(ctx, "column", node.id)}>
      {node.widgets.map((w) => (
        <Widget key={w.id} node={w} ctx={ctx} />
      ))}
      {ctx.site.edit && node.widgets.length === 0 && (
        <button type="button" className="b-add" data-b-add={node.id} data-b-scope={ctx.scope} aria-label="Add widget">
          +
        </button>
      )}
    </div>
  );
}

function Row({ node, ctx }: { node: RowNode; ctx: RenderCtx }) {
  const cssId = str(resolveSettings(node.settings, fieldsOf("row")).cssId);
  return (
    <div className={`b-row b-${node.id}`} id={cssId || undefined} {...editAttrs(ctx, "row", node.id)}>
      {node.columns.map((c) => (
        <Column key={c.id} node={c} ctx={ctx} />
      ))}
    </div>
  );
}

function Section({ node, ctx }: { node: SectionNode; ctx: RenderCtx }) {
  const cssId = str(resolveSettings(node.settings, fieldsOf("section")).cssId);
  return (
    <section className={`b-section b-${node.id}`} id={cssId || undefined} {...editAttrs(ctx, "section", node.id)}>
      <div className="b-container">
        {node.rows.map((r) => (
          <Row key={r.id} node={r} ctx={ctx} />
        ))}
      </div>
    </section>
  );
}

/** Renders a page, header or footer document. */
export function RenderDoc({ doc, ctx }: { doc: PageDoc; ctx: RenderCtx }) {
  if (doc.sections.length === 0) {
    return ctx.site.edit ? (
      <div className="b-empty" data-b-add-section="0" data-b-scope={ctx.scope}>
        <button type="button" className="b-add-section" data-b-add-section="0" data-b-scope={ctx.scope}>
          + Add a section
        </button>
      </div>
    ) : null;
  }
  return (
    <>
      {doc.sections.map((s) => (
        <Section key={s.id} node={s} ctx={ctx} />
      ))}
    </>
  );
}
