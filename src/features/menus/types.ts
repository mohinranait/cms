/** One link of a navigation menu; children show as a dropdown. Plain JSON. */
export type MenuItem = { id: string; label: string; url: string; newTab: boolean; children: MenuItem[] };

export type MenuSummary = { id: string; handle: string; name: string; itemCount: number; updatedAt: Date };

export type MenuDetails = { id: string; handle: string; name: string; items: MenuItem[] };

const LINK = /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[\w-]*|mailto:[^\s"'<>]+|tel:[+\d\s()-]+)$/i;
export const MAX_DEPTH = 3;
const MAX_ITEMS = 60;

export function newMenuItemId() {
  return Math.random().toString(36).slice(2, 10);
}

/** Validates a menu tree from the editor or the database. Never throws. */
export function normalizeMenuItems(input: unknown, depth = 1): MenuItem[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_ITEMS).flatMap((raw): MenuItem[] => {
    if (!raw || typeof raw !== "object") return [];
    const i = raw as Record<string, unknown>;
    const label = typeof i.label === "string" ? i.label.trim().slice(0, 80) : "";
    const url = typeof i.url === "string" && LINK.test(i.url.trim()) ? i.url.trim() : "";
    if (!label) return [];
    return [
      {
        id: typeof i.id === "string" && /^[a-z0-9]{4,20}$/.test(i.id) ? i.id : newMenuItemId(),
        label,
        url,
        newTab: i.newTab === true,
        children: depth < MAX_DEPTH ? normalizeMenuItems(i.children, depth + 1) : [],
      },
    ];
  });
}

export function countMenuItems(items: MenuItem[]): number {
  return items.reduce((n, i) => n + 1 + countMenuItems(i.children), 0);
}
