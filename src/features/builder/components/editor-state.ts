"use client";

import type { PageDoc, Settings } from "@/builder/types";

/** Everything the editor can change, as one snapshot (for undo / redo). */
export type Docs = { page: PageDoc; header: PageDoc; footer: PageDoc; settings: Settings };
export type Target = keyof Docs;

export type EditorState = {
  docs: Docs;
  past: Docs[];
  future: Docs[];
  /** Targets changed since the last save */
  dirty: Target[];
  /** Coalesces rapid edits of the same thing (typing) into one undo step */
  lastKey: string | null;
  lastAt: number;
};

export type EditorAction =
  | { type: "edit"; target: Target; value: PageDoc | Settings; key?: string }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "load-page"; page: PageDoc }
  | { type: "replace"; target: Target; value: PageDoc | Settings }
  /** `docs` is the snapshot that was saved; targets edited since stay dirty */
  | { type: "saved"; targets: Target[]; docs: Docs };

const HISTORY = 80;
const TARGETS: Target[] = ["page", "header", "footer", "settings"];

const changed = (a: Docs, b: Docs) => TARGETS.filter((t) => a[t] !== b[t]);
const merge = (a: Target[], b: Target[]) => [...new Set([...a, ...b])];

export function initEditor(docs: Docs): EditorState {
  return { docs, past: [], future: [], dirty: [], lastKey: null, lastAt: 0 };
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "edit": {
      const docs = { ...state.docs, [action.target]: action.value } as Docs;
      const now = Date.now();
      const coalesce = action.key !== undefined && action.key === state.lastKey && now - state.lastAt < 800;
      return {
        docs,
        past: coalesce ? state.past : [...state.past.slice(-HISTORY + 1), state.docs],
        future: [],
        dirty: merge(state.dirty, [action.target]),
        lastKey: action.key ?? null,
        lastAt: now,
      };
    }
    case "undo": {
      const prev = state.past.at(-1);
      if (!prev) return state;
      return { ...state, docs: prev, past: state.past.slice(0, -1), future: [state.docs, ...state.future], dirty: merge(state.dirty, changed(prev, state.docs)), lastKey: null };
    }
    case "redo": {
      const next = state.future[0];
      if (!next) return state;
      return { ...state, docs: next, past: [...state.past, state.docs], future: state.future.slice(1), dirty: merge(state.dirty, changed(next, state.docs)), lastKey: null };
    }
    case "load-page":
      // Another page: its history doesn't mix with this one.
      return { docs: { ...state.docs, page: action.page }, past: [], future: [], dirty: state.dirty.filter((t) => t !== "page"), lastKey: null, lastAt: 0 };
    case "replace":
      return { ...state, docs: { ...state.docs, [action.target]: action.value } as Docs, past: [...state.past, state.docs], future: [], lastKey: null };
    case "saved":
      return { ...state, dirty: state.dirty.filter((t) => !action.targets.includes(t) || state.docs[t] !== action.docs[t]) };
  }
}
