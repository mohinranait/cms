/**
 * Creating, changing and validating page documents. All functions are pure
 * (they return a new document), so the editor can keep an undo history.
 */
import { FONTS, isResponsiveValue, type FieldDef } from "./fields";
import { COLUMN_FIELDS, ROW_FIELDS, SECTION_FIELDS } from "./nodes";
import { DEVICES, type ColumnNode, type Json, type NodeKind, type PageDoc, type RowNode, type SectionNode, type Settings, type Spacing, type WidgetNode } from "./types";
import { REQUIRED_CHECKOUT_FIELDS, getWidget, widgetFields } from "./widgets/defs";

export const LIMITS = { sections: 80, rows: 12, columns: 12, widgets: 60, repeater: 60 } as const;

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 4);
}

export const emptyDoc = (): PageDoc => ({ sections: [] });

// ---- Factories --------------------------------------------------------------

/** Mobile always stacks; tablet keeps halves, quarters become halves. */
function columnSpan(desktop: number): Settings {
  const tablet = desktop <= 3 ? 6 : desktop;
  return { span: { desktop, ...(tablet !== desktop ? { tablet } : {}), mobile: 12 } };
}

export function newColumn(span = 12, widgets: WidgetNode[] = []): ColumnNode {
  return { id: newId(), settings: columnSpan(span), widgets };
}

export function newRow(layout: number[] = [12]): RowNode {
  return { id: newId(), settings: {}, columns: layout.map((span) => newColumn(span)) };
}

export function newSection(layout: number[] = [12], settings: Settings = {}): SectionNode {
  return { id: newId(), settings, rows: [newRow(layout)] };
}

export function newWidget(type: string, settings: Settings = {}): WidgetNode {
  return { id: newId(), type, settings };
}

/** Deep copy with fresh ids (duplicate, templates). */
export function cloneWithNewIds<T extends SectionNode | RowNode | ColumnNode | WidgetNode>(node: T): T {
  const copy = JSON.parse(JSON.stringify(node)) as T;
  const walk = (n: { id: string; rows?: RowNode[]; columns?: ColumnNode[]; widgets?: WidgetNode[] }) => {
    n.id = newId();
    n.rows?.forEach(walk);
    n.columns?.forEach(walk);
    n.widgets?.forEach(walk);
  };
  walk(copy);
  return copy;
}

export function cloneDoc(doc: PageDoc): PageDoc {
  return { sections: doc.sections.map((s) => cloneWithNewIds(s)) };
}

// ---- Finding nodes ------------------------------------------------------------

export type Located =
  | { kind: "section"; node: SectionNode; index: number }
  | { kind: "row"; node: RowNode; index: number; section: SectionNode }
  | { kind: "column"; node: ColumnNode; index: number; row: RowNode; section: SectionNode }
  | { kind: "widget"; node: WidgetNode; index: number; column: ColumnNode; row: RowNode; section: SectionNode };

export function findNode(doc: PageDoc, id: string): Located | null {
  for (const [si, section] of doc.sections.entries()) {
    if (section.id === id) return { kind: "section", node: section, index: si };
    for (const [ri, row] of section.rows.entries()) {
      if (row.id === id) return { kind: "row", node: row, index: ri, section };
      for (const [ci, column] of row.columns.entries()) {
        if (column.id === id) return { kind: "column", node: column, index: ci, row, section };
        for (const [wi, widget] of column.widgets.entries()) {
          if (widget.id === id) return { kind: "widget", node: widget, index: wi, column, row, section };
        }
      }
    }
  }
  return null;
}

/** Fields of any node. */
export function fieldsOf(kind: NodeKind, widgetType?: string): FieldDef[] {
  if (kind === "widget") return widgetFields(widgetType ?? "");
  return kind === "section" ? SECTION_FIELDS : kind === "row" ? ROW_FIELDS : COLUMN_FIELDS;
}

// ---- Editing (immutable) ------------------------------------------------------

/** Rebuilds the document, letting `fn` replace any node (return the node unchanged to keep it). */
function mapDoc(
  doc: PageDoc,
  fn: {
    sections?: (list: SectionNode[]) => SectionNode[];
    rows?: (list: RowNode[], section: SectionNode) => RowNode[];
    columns?: (list: ColumnNode[], row: RowNode) => ColumnNode[];
    widgets?: (list: WidgetNode[], column: ColumnNode) => WidgetNode[];
  },
): PageDoc {
  const sections = (fn.sections ? fn.sections(doc.sections) : doc.sections).map((s) => {
    const rows = (fn.rows ? fn.rows(s.rows, s) : s.rows).map((r) => {
      const columns = (fn.columns ? fn.columns(r.columns, r) : r.columns).map((c) => {
        const widgets = fn.widgets ? fn.widgets(c.widgets, c) : c.widgets;
        return widgets === c.widgets ? c : { ...c, widgets };
      });
      return columns.every((c, i) => c === r.columns[i]) && columns.length === r.columns.length ? r : { ...r, columns };
    });
    return rows.every((r, i) => r === s.rows[i]) && rows.length === s.rows.length ? s : { ...s, rows };
  });
  return { sections };
}

const replaceIn = <T extends { id: string }>(list: T[], id: string, f: (n: T) => T) =>
  list.some((n) => n.id === id) ? list.map((n) => (n.id === id ? f(n) : n)) : list;

export function updateNodeSettings(doc: PageDoc, id: string, settings: Settings): PageDoc {
  const set = <T extends { settings: Settings }>(n: T): T => ({ ...n, settings });
  return mapDoc(doc, {
    sections: (l) => replaceIn(l, id, set),
    rows: (l) => replaceIn(l, id, set),
    columns: (l) => replaceIn(l, id, set),
    widgets: (l) => replaceIn(l, id, set),
  });
}

export function removeNode(doc: PageDoc, id: string): PageDoc {
  const located = findNode(doc, id);
  if (located?.kind === "widget" && getWidget(located.node.type)?.locked) return doc;
  const drop = <T extends { id: string }>(l: T[]) => (l.some((n) => n.id === id) ? l.filter((n) => n.id !== id) : l);
  return mapDoc(doc, { sections: drop, rows: drop, columns: drop, widgets: drop });
}

export function duplicateNode(doc: PageDoc, id: string): { doc: PageDoc; newId: string | null } {
  const located = findNode(doc, id);
  if (!located) return { doc, newId: null };
  if (located.kind === "widget" && getWidget(located.node.type)?.locked) return { doc, newId: null };
  const copy = cloneWithNewIds(located.node);
  const insert = <T extends { id: string }>(l: T[]) => {
    const i = l.findIndex((n) => n.id === id);
    return i < 0 ? l : [...l.slice(0, i + 1), copy as unknown as T, ...l.slice(i + 1)];
  };
  return {
    doc: mapDoc(doc, { sections: insert, rows: insert, columns: insert, widgets: insert }),
    newId: copy.id,
  };
}

/** Moves a node one place up (-1) or down (1) among its siblings. */
export function moveNode(doc: PageDoc, id: string, dir: -1 | 1): PageDoc {
  const move = <T extends { id: string }>(l: T[]) => {
    const i = l.findIndex((n) => n.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= l.length) return l;
    const next = [...l];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };
  return mapDoc(doc, { sections: move, rows: move, columns: move, widgets: move });
}

/** Moves a widget into a column at an index (drag and drop). */
export function moveWidget(doc: PageDoc, widgetId: string, columnId: string, index: number): PageDoc {
  const located = findNode(doc, widgetId);
  if (located?.kind !== "widget") return doc;
  const widget = located.node;
  const without = mapDoc(doc, { widgets: (l) => (l.some((w) => w.id === widgetId) ? l.filter((w) => w.id !== widgetId) : l) });
  return mapDoc(without, {
    widgets: (l, column) => {
      if (column.id !== columnId) return l;
      const i = Math.max(0, Math.min(index, l.length));
      return [...l.slice(0, i), widget, ...l.slice(i)];
    },
  });
}

/** Moves a section to an index (drag and drop). */
export function moveSectionTo(doc: PageDoc, id: string, index: number): PageDoc {
  const from = doc.sections.findIndex((s) => s.id === id);
  if (from < 0) return doc;
  const sections = [...doc.sections];
  const [s] = sections.splice(from, 1);
  sections.splice(Math.max(0, Math.min(index > from ? index - 1 : index, sections.length)), 0, s);
  return { sections };
}

export function insertSection(doc: PageDoc, section: SectionNode, index = doc.sections.length): PageDoc {
  if (doc.sections.length >= LIMITS.sections) return doc;
  const i = Math.max(0, Math.min(index, doc.sections.length));
  return { sections: [...doc.sections.slice(0, i), section, ...doc.sections.slice(i)] };
}

export function addRow(doc: PageDoc, sectionId: string, layout: number[]): { doc: PageDoc; row: RowNode } {
  const row = newRow(layout);
  return {
    doc: mapDoc(doc, { rows: (l, s) => (s.id === sectionId && l.length < LIMITS.rows ? [...l, row] : l) }),
    row,
  };
}

export function addColumn(doc: PageDoc, rowId: string): { doc: PageDoc; column: ColumnNode } {
  const column = newColumn(6);
  return {
    doc: mapDoc(doc, { columns: (l, r) => (r.id === rowId && l.length < LIMITS.columns ? [...l, column] : l) }),
    column,
  };
}

export function addWidget(doc: PageDoc, columnId: string, type: string, index?: number): { doc: PageDoc; widget: WidgetNode } {
  const widget = newWidget(type);
  return {
    doc: mapDoc(doc, {
      widgets: (l, c) => {
        if (c.id !== columnId || l.length >= LIMITS.widgets) return l;
        const i = index === undefined ? l.length : Math.max(0, Math.min(index, l.length));
        return [...l.slice(0, i), widget, ...l.slice(i)];
      },
    }),
    widget,
  };
}

/** Sets a row's columns to a layout, keeping existing columns' widgets. */
export function setRowLayout(doc: PageDoc, rowId: string, layout: number[]): PageDoc {
  return mapDoc(doc, {
    columns: (l, r) => {
      if (r.id !== rowId) return l;
      const next = layout.map((span, i) => (l[i] ? { ...l[i], settings: { ...l[i].settings, ...columnSpan(span) } } : newColumn(span)));
      // Widgets of removed columns move into the last column.
      const extra = l.slice(layout.length).flatMap((c) => c.widgets);
      if (extra.length) next[next.length - 1] = { ...next[next.length - 1], widgets: [...next[next.length - 1].widgets, ...extra] };
      return next;
    },
  });
}

// ---- Validation -----------------------------------------------------------------

const ID = /^[a-z0-9]{4,20}$/;
const COLOR = /^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/deg]+\)|transparent|currentColor)$/;
const IMAGE = /^(https?:\/\/[^\s"'()\\<>]+|\/[^\s"'()\\<>]*)$/i;
const LINK = /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[\w-]*|mailto:[^\s"'<>]+|tel:[+\d\s()-]+)$/i;
const REF = /^[A-Za-z0-9_-]{0,64}$/;

function cleanValue(field: FieldDef, v: Json | undefined): Json | undefined {
  if (v === undefined || v === null) return v === null && (field.type === "number" || field.type === "spacing") ? null : undefined;
  switch (field.type) {
    case "text":
      return typeof v === "string" ? v.slice(0, field.max ?? 5000) : undefined;
    case "number": {
      if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
      const min = field.min ?? -10_000;
      const max = field.max ?? 10_000;
      return Math.min(max, Math.max(min, v));
    }
    case "select":
    case "align":
      return typeof v === "string" && field.options.some((o) => o.value === v) ? v : undefined;
    case "toggle":
      return typeof v === "boolean" ? v : undefined;
    case "color":
      return typeof v === "string" && (v === "" || COLOR.test(v.trim())) ? v.trim() : undefined;
    case "image":
      return typeof v === "string" && (v === "" || IMAGE.test(v.trim())) ? v.trim() : undefined;
    case "link":
      return typeof v === "string" && (v === "" || LINK.test(v.trim())) ? v.trim() : undefined;
    case "font":
      return typeof v === "string" && (v === "" || (FONTS as readonly string[]).includes(v)) ? v : undefined;
    case "reference":
      return typeof v === "string" && REF.test(v) ? v : undefined;
    case "spacing": {
      if (typeof v !== "object" || Array.isArray(v)) return undefined;
      const side = (x: Json | undefined) => (typeof x === "number" && Number.isFinite(x) ? Math.min(1000, Math.max(-500, x)) : null);
      const out: Spacing = { top: side(v.top), right: side(v.right), bottom: side(v.bottom), left: side(v.left) };
      return out;
    }
    case "repeater": {
      if (!Array.isArray(v)) return undefined;
      return v
        .slice(0, field.max ?? LIMITS.repeater)
        .filter((item): item is Settings => typeof item === "object" && item !== null && !Array.isArray(item))
        .map((item) => cleanSettings(item, field.fields));
    }
  }
}

/** Keeps only known fields with valid values. Safe on any input. */
export function cleanSettings(input: unknown, fields: FieldDef[]): Settings {
  const out: Settings = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  const settings = input as Settings;
  for (const field of fields) {
    const v = settings[field.key];
    if (v === undefined) continue;
    if (field.responsive && isResponsiveValue(v)) {
      const per: Settings = {};
      for (const d of DEVICES) {
        const c = cleanValue(field, v[d]);
        if (c !== undefined && c !== null && c !== "") per[d] = c;
      }
      if (Object.keys(per).length) out[field.key] = per;
    } else {
      const c = cleanValue(field, v);
      if (c !== undefined) out[field.key] = c;
    }
  }
  // Repeater items may carry an internal key (checkout fields).
  if (typeof settings.key === "string" && /^[a-z0-9_]{1,40}$/.test(settings.key)) out.key = settings.key;
  return out;
}

function cleanWidget(input: unknown): WidgetNode | null {
  if (!input || typeof input !== "object") return null;
  const w = input as { id?: unknown; type?: unknown; settings?: unknown };
  if (typeof w.type !== "string" || !getWidget(w.type)) return null;
  const settings = cleanSettings(w.settings, widgetFields(w.type));
  if (w.type === "checkout-main") settings.fields = lockCheckoutFields(settings.fields);
  return { id: typeof w.id === "string" && ID.test(w.id) ? w.id : newId(), type: w.type, settings };
}

/** Name, phone and address always exist, are shown and required. */
function lockCheckoutFields(value: Json | undefined): Json {
  const def = getWidget("checkout-main")!.fields.find((f) => f.key === "fields");
  const defaults = def?.type === "repeater" ? def.default : [];
  const items = Array.isArray(value) ? (value as Settings[]) : defaults;
  const out = items.filter((i) => typeof i.key !== "string" || i.key !== "");
  for (const key of REQUIRED_CHECKOUT_FIELDS) {
    const found = out.find((i) => i.key === key);
    if (found) {
      found.required = true;
      found.enabled = true;
    } else {
      const d = defaults.find((i) => i.key === key);
      if (d) out.push({ ...d });
    }
  }
  // Custom fields get a stable key from their label.
  return out.map((i, n) => (typeof i.key === "string" ? i : { ...i, key: `custom_${n}` }));
}

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): { id?: unknown; settings?: unknown; rows?: unknown; columns?: unknown; widgets?: unknown } =>
  v && typeof v === "object" ? (v as Record<string, unknown>) : {};
const nodeId = (v: unknown) => (typeof v === "string" && ID.test(v) ? v : newId());

/** Validates a whole document (from the editor or the database). Never throws. */
export function cleanDoc(input: unknown): PageDoc {
  const sections = arr(input && typeof input === "object" ? (input as { sections?: unknown }).sections : undefined)
    .slice(0, LIMITS.sections)
    .map((s): SectionNode => {
      const so = obj(s);
      return {
        id: nodeId(so.id),
        settings: cleanSettings(so.settings, SECTION_FIELDS),
        rows: arr(so.rows)
          .slice(0, LIMITS.rows)
          .map((r): RowNode => {
            const ro = obj(r);
            return {
              id: nodeId(ro.id),
              settings: cleanSettings(ro.settings, ROW_FIELDS),
              columns: arr(ro.columns)
                .slice(0, LIMITS.columns)
                .map((c): ColumnNode => {
                  const co = obj(c);
                  return {
                    id: nodeId(co.id),
                    settings: cleanSettings(co.settings, COLUMN_FIELDS),
                    widgets: arr(co.widgets)
                      .slice(0, LIMITS.widgets)
                      .map(cleanWidget)
                      .filter((w): w is WidgetNode => w !== null),
                  };
                }),
            };
          }),
      };
    });
  return { sections };
}

/** Every widget of a document, in order. */
export function allWidgets(doc: PageDoc): WidgetNode[] {
  return doc.sections.flatMap((s) => s.rows.flatMap((r) => r.columns.flatMap((c) => c.widgets)));
}
