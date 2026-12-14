import type { ReactNode } from "react";
import type { SectionInstance } from "@/features/theme/types";
import { ImageBanner, ImageWithText, RichText, type ContentStyle } from "./content";
import { Slideshow } from "./slideshow";
import { CustomSection, type ThemeParts } from "./custom";

export { sharedSectionSchemas } from "./schemas";
export type { ThemeParts } from "./custom";

/** Renders a shared content section, or undefined if `section.type` isn't one. */
export function renderSharedSection(
  section: SectionInstance,
  style: ContentStyle,
  parts: ThemeParts,
): ReactNode | undefined {
  switch (section.type) {
    case "custom":
      return <CustomSection section={section} style={style} parts={parts} />;
    case "slideshow":
      return <Slideshow settings={section.settings} blocks={section.blocks ?? []} style={style} />;
    case "image-banner":
      return <ImageBanner settings={section.settings} style={style} />;
    case "image-with-text":
      return <ImageWithText settings={section.settings} style={style} />;
    case "rich-text":
      return <RichText settings={section.settings} style={style} />;
    default:
      return undefined;
  }
}
