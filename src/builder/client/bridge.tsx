"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Runs inside the builder's preview iframe. Outlines nodes on hover, reports
 * clicks to the editor and reloads the server-rendered preview when the
 * editor saved a change. Messages:
 *   preview → editor: akaar:ready, akaar:select {id, kind, scope}, akaar:add-widget {columnId, scope},
 *                     akaar:add-section {scope, index}
 *   editor → preview: akaar:refresh, akaar:focus {id}
 */
export function BuilderBridge(): null {
  const router = useRouter();

  useEffect(() => {
    if (window.parent === window) return;
    const post = (data: Record<string, unknown>) => window.parent.postMessage(data, "*");
    let selected: string | null = null;

    const mark = (id: string | null, scroll: boolean) => {
      selected = id;
      document.querySelectorAll("[data-b-selected]").forEach((el) => el.removeAttribute("data-b-selected"));
      if (!id) return;
      const el = document.querySelector(`[data-b-id="${CSS.escape(id)}"]`);
      if (!el) return;
      el.setAttribute("data-b-selected", "");
      if (scroll) {
        const r = el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      const add = target.closest("[data-b-add]");
      const addSection = target.closest("[data-b-add-section]");
      const node = target.closest("[data-b-id]");
      // Nothing inside the preview navigates or submits.
      if (target.closest("a, button, input, select, textarea, label, summary, form")) e.preventDefault();
      e.stopPropagation();
      if (add) {
        e.preventDefault();
        post({ type: "akaar:add-widget", columnId: add.getAttribute("data-b-add"), scope: add.getAttribute("data-b-scope") });
        return;
      }
      if (addSection) {
        e.preventDefault();
        post({ type: "akaar:add-section", scope: addSection.getAttribute("data-b-scope"), index: Number(addSection.getAttribute("data-b-add-section")) || 0 });
        return;
      }
      if (node) {
        e.preventDefault();
        const id = node.getAttribute("data-b-id");
        mark(id, false);
        post({ type: "akaar:select", id, kind: node.getAttribute("data-b-kind"), scope: node.getAttribute("data-b-scope") });
      }
    };

    const onSubmit = (e: Event) => e.preventDefault();

    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent) return;
      const data = e.data as { type?: string; id?: string | null } | null;
      if (data?.type === "akaar:refresh") router.refresh();
      if (data?.type === "akaar:focus") mark(data.id ?? null, true);
    };

    // After a refresh the DOM is new: keep the outline on the selected node.
    const observer = new MutationObserver(() => {
      if (selected && !document.querySelector("[data-b-selected]")) mark(selected, false);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("message", onMessage);
    post({ type: "akaar:ready", path: window.location.pathname });
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("message", onMessage);
    };
  }, [router]);

  return null;
}
