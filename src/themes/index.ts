import type { ThemeSchema } from "@/features/theme/types";
import { basicThemeSchema } from "./basic/schema";
import { glossyglowThemeSchema } from "./glossyglow/schema";

/** Code themes a store can use. Add new themes here. */
export const themeSchemas: Record<string, ThemeSchema> = {
  basic: basicThemeSchema,
  glossyglow: glossyglowThemeSchema,
};

export const DEFAULT_THEME = "basic";

export function getThemeSchema(key: string | null | undefined): ThemeSchema {
  return themeSchemas[key ?? DEFAULT_THEME] ?? themeSchemas[DEFAULT_THEME];
}
