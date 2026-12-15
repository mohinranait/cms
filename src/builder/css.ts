/**
 * Turns the style settings of a document into one CSS string. Each node gets
 * the class `b-<id>`; responsive values become desktop-first media queries
 * (desktop rules, then laptop, tablet and mobile overrides).
 */
import { ownValue, px, type CssBinding, type FieldDef } from "./fields";
import { fieldsOf } from "./document";
import { DEVICES, DEVICE_MAX_WIDTH, type Device, type Json, type PageDoc, type Settings } from "./types";

type Rules = Map<string, string[]>; // selector → declarations

const SAFE = /^[^<>{};\\]*$/;

function defaultFormat(field: FieldDef, v: Json): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (field.type === "number") return px(v);
  if (typeof v === "string" || typeof v === "number") return String(v);
  return null;
}

function emit(rules: Rules, selector: string, property: string, value: string | null) {
  if (value === null || !SAFE.test(value)) return;
  const list = rules.get(selector) ?? [];
  list.push(`${property}:${value}`);
  rules.set(selector, list);
}

function emitField(rules: Rules, base: string, field: FieldDef, v: Json) {
  const bindings: CssBinding[] = Array.isArray(field.css) ? field.css : field.css ? [field.css] : [];
  for (const b of bindings) {
    const selector = base + (b.selector ?? "");
    if (field.type === "spacing" && !b.format) {
      if (!v || typeof v !== "object" || Array.isArray(v)) continue;
      for (const side of ["top", "right", "bottom", "left"] as const) {
        const n = v[side];
        if (typeof n === "number") emit(rules, selector, `${b.property}-${side}`, `${n}px`);
      }
      continue;
    }
    emit(rules, selector, b.property, b.format ? b.format(v) : defaultFormat(field, v));
  }
}

function nodeRules(perDevice: Record<Device, Rules>, id: string, settings: Settings, fields: FieldDef[]) {
  const base = `.b-${id}`;
  for (const field of fields) {
    if (!field.css) continue;
    for (const device of DEVICES) {
      const v = ownValue(settings, field, device);
      if (v === undefined || v === null || v === "") {
        // An unset desktop value falls back to the field's default.
        const d = field.default as Json;
        if (device === "desktop" && d !== null && d !== "" && d !== false) emitField(perDevice.desktop, base, field, d);
        continue;
      }
      emitField(perDevice[device], base, field, v);
    }
  }
}

function serialize(rules: Rules): string {
  let out = "";
  for (const [selector, decls] of rules) out += `${selector}{${decls.join(";")}}`;
  return out;
}

/** CSS for every node of the documents (page, header, footer). */
export function compileCss(...docs: PageDoc[]): string {
  const perDevice = Object.fromEntries(DEVICES.map((d) => [d, new Map()])) as Record<Device, Rules>;
  for (const doc of docs) {
    for (const s of doc.sections) {
      nodeRules(perDevice, s.id, s.settings, fieldsOf("section"));
      for (const r of s.rows) {
        nodeRules(perDevice, r.id, r.settings, fieldsOf("row"));
        for (const c of r.columns) {
          nodeRules(perDevice, c.id, c.settings, fieldsOf("column"));
          for (const w of c.widgets) nodeRules(perDevice, w.id, w.settings, fieldsOf("widget", w.type));
        }
      }
    }
  }
  let css = serialize(perDevice.desktop);
  for (const device of DEVICES.slice(1)) {
    const body = serialize(perDevice[device]);
    if (body) css += `@media (max-width:${DEVICE_MAX_WIDTH[device]! + 0.98}px){${body}}`;
  }
  return css;
}

/** CSS custom properties from global theme settings (see site-settings.ts). */
export function compileVars(vars: Record<string, string | null>): string {
  const decls = Object.entries(vars)
    .filter(([, v]) => v !== null && v !== "" && SAFE.test(v!))
    .map(([k, v]) => `${k}:${v}`);
  return decls.length ? `:root{${decls.join(";")}}` : "";
}
