import type { Slide } from "./types";

const MAX_SLIDES = 12;

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const image = (v: unknown) => {
  const s = str(v);
  return s === "" || /^https?:\/\/\S+$/i.test(s) || /^\/[A-Za-z0-9/_.-]*$/.test(s) ? s : "";
};
const link = (v: unknown) => {
  const s = str(v);
  return s === "" || /^(https?:\/\/|\/)/i.test(s) ? s : "";
};

export function newSlideId() {
  return Math.random().toString(36).slice(2, 10);
}

export function emptySlide(): Slide {
  return { id: newSlideId(), image: "", mobileImage: "", title: "", text: "", buttonText: "", buttonLink: "" };
}

/** Validates slides from the editor or the database. Safe on user input. */
export function normalizeSlides(input: unknown): Slide[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_SLIDES).flatMap((item): Slide[] => {
    if (!item || typeof item !== "object") return [];
    const s = item as Record<string, unknown>;
    return [
      {
        id: typeof s.id === "string" && /^[a-z0-9]{1,20}$/.test(s.id) ? s.id : newSlideId(),
        image: image(s.image),
        mobileImage: image(s.mobileImage),
        title: str(s.title, 200),
        text: str(s.text, 1000),
        buttonText: str(s.buttonText, 60),
        buttonLink: link(s.buttonLink),
      },
    ];
  });
}

export { MAX_SLIDES };
