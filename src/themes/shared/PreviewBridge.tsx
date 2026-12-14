"use client";

import { useEffect } from "react";

/**
 * Runs inside the theme editor's preview iframe. Outlines sections on hover,
 * tells the editor which section was clicked, and scrolls to / highlights
 * the section the editor selects. Messages:
 *   preview → editor: { type: "akaar:select", id }, { type: "akaar:ready" }
 *   editor → preview: { type: "akaar:focus", id }
 */
const ATTR = "data-akaar-section";

export function PreviewBridge(): null {
  useEffect(() => {
    if (window.parent === window) return;

    const style = document.createElement("style");
    style.textContent = `
      [${ATTR}] { position: relative; }
      [${ATTR}]:hover { outline: 2px dashed #2563eb; outline-offset: -2px; cursor: pointer; }
      [${ATTR}][data-akaar-selected] { outline: 2px solid #2563eb; outline-offset: -2px; }
    `;
    document.head.appendChild(style);

    const select = (id: string | null, scroll: boolean) => {
      document.querySelectorAll(`[${ATTR}]`).forEach((el) => {
        if (el.getAttribute(ATTR) === id) {
          el.setAttribute("data-akaar-selected", "");
          if (scroll) el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          el.removeAttribute("data-akaar-selected");
        }
      });
    };

    // Capture phase, so links and buttons inside sections don't navigate.
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest(`[${ATTR}]`);
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const id = el.getAttribute(ATTR);
      select(id, false);
      window.parent.postMessage({ type: "akaar:select", id }, "*");
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent) return;
      const data = e.data as { type?: string; id?: string } | null;
      if (data?.type === "akaar:focus") select(data.id ?? null, true);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "akaar:ready" }, "*");

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("message", onMessage);
      style.remove();
    };
  }, []);

  return null;
}
