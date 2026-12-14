import type {
  BlockInstance,
  FieldDef,
  SectionInstance,
  SectionSchema,
  SettingsValues,
  ThemeDocument,
  ThemeSchema,
} from "./types";

export function fieldDefaults(fields: FieldDef[]): SettingsValues {
  return Object.fromEntries(fields.map((f) => [f.key, f.default]));
}

/** Image values: an https/http URL or a path on this site ("/media/…"). */
function isImageValue(v: string) {
  return v === "" || /^https?:\/\/\S+$/i.test(v) || /^\/[A-Za-z0-9/_.-]*$/.test(v);
}

/** Keeps only known keys with values of the right type; fills in defaults. */
export function sanitizeSettings(fields: FieldDef[], input: unknown): SettingsValues {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: SettingsValues = {};
  for (const f of fields) {
    const v = raw[f.key];
    switch (f.type) {
      case "boolean":
        out[f.key] = typeof v === "boolean" ? v : f.default;
        break;
      case "number": {
        let n = typeof v === "number" && Number.isFinite(v) ? v : f.default;
        if (f.min !== undefined) n = Math.max(f.min, n);
        if (f.max !== undefined) n = Math.min(f.max, n);
        out[f.key] = n;
        break;
      }
      case "select":
        out[f.key] =
          typeof v === "string" && f.options.some((o) => o.value === v) ? v : f.default;
        break;
      case "color":
        out[f.key] = typeof v === "string" && (v === "" || /^#[0-9a-fA-F]{6}$/.test(v)) ? v : f.default;
        break;
      case "image":
        out[f.key] = typeof v === "string" && isImageValue(v.trim()) ? v.trim().slice(0, 2000) : f.default;
        break;
      case "reference":
        out[f.key] = typeof v === "string" && /^[A-Za-z0-9_-]{0,100}$/.test(v) ? v : f.default;
        break;
      case "url":
        // Links: absolute http(s), a path on the store, or empty
        out[f.key] =
          typeof v === "string" && (v === "" || /^(https?:\/\/|\/)/i.test(v.trim()))
            ? v.trim().slice(0, 2000)
            : f.default;
        break;
      default:
        out[f.key] = typeof v === "string" ? v.slice(0, 5000) : f.default;
    }
  }
  return out;
}

export function newSectionId() {
  return Math.random().toString(36).slice(2, 10);
}

const ID_RE = /^[a-z0-9]{1,20}$/;

export function createBlock(def: SectionSchema, type: string): BlockInstance | null {
  const block = def.blocks?.find((b) => b.type === type);
  if (!block) return null;
  return { id: newSectionId(), type, settings: fieldDefaults(block.fields) };
}

export function createSection(schema: ThemeSchema, type: string): SectionInstance | null {
  const def = schema.sections.find((s) => s.type === type);
  if (!def) return null;
  const section: SectionInstance = {
    id: newSectionId(),
    type,
    enabled: true,
    settings: fieldDefaults(def.fields),
  };
  // Start block sections with one block so there is something to edit
  if (def.blocks?.length) {
    const first = createBlock(def, def.blocks[0].type);
    section.blocks = first ? [first] : [];
  }
  return section;
}

function normalizeBlocks(def: SectionSchema, input: unknown): BlockInstance[] | undefined {
  if (!def.blocks?.length) return undefined;
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: BlockInstance[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const b = item as Record<string, unknown>;
    const blockDef = def.blocks.find((d) => d.type === b.type);
    if (!blockDef) continue;
    let id = typeof b.id === "string" && ID_RE.test(b.id) ? b.id : newSectionId();
    if (seen.has(id)) id = newSectionId();
    seen.add(id);
    out.push({ id, type: blockDef.type, settings: sanitizeSettings(blockDef.fields, b.settings) });
    if (def.maxBlocks && out.length >= def.maxBlocks) break;
  }
  return out;
}

export function defaultDocument(schema: ThemeSchema): ThemeDocument {
  return {
    settings: fieldDefaults(schema.settings),
    home: schema.defaultHome.map((s) => ({ ...s, id: newSectionId() })),
  };
}

/**
 * Validates a theme document against the theme's schema: drops unknown
 * section/block types and settings, fills in defaults. Safe to run on user input.
 */
export function normalizeDocument(schema: ThemeSchema, input: unknown): ThemeDocument {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const home = Array.isArray(raw.home) ? raw.home : null;
  const seen = new Set<string>();

  return {
    settings: sanitizeSettings(schema.settings, raw.settings),
    home: home
      ? home.flatMap((item): SectionInstance[] => {
          if (!item || typeof item !== "object") return [];
          const s = item as Record<string, unknown>;
          const def = schema.sections.find((d) => d.type === s.type);
          if (!def) return [];
          let id = typeof s.id === "string" && ID_RE.test(s.id) ? s.id : newSectionId();
          if (seen.has(id)) id = newSectionId();
          seen.add(id);
          const section: SectionInstance = {
            id,
            type: def.type,
            enabled: s.enabled !== false,
            settings: sanitizeSettings(def.fields, s.settings),
          };
          const blocks = normalizeBlocks(def, s.blocks);
          if (blocks) section.blocks = blocks;
          return [section];
        })
      : defaultDocument(schema).home,
  };
}

/** Text setting, or the fallback when it is empty. */
export function textOr(settings: SettingsValues, key: string, fallback: string): string {
  const v = settings[key];
  return typeof v === "string" && v.trim() ? v : fallback;
}
