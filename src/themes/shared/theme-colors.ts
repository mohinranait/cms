import type { SettingsValues } from "@/features/theme/types";

/** The part of AMS `info/basic` settings that themes color with. */
interface ColoredSettings {
  colors?: { primary?: string; secondary?: string } | null;
}

/** Returns AMS settings with the theme's color overrides applied. */
export function applyThemeColors<T extends ColoredSettings>(settings: T, theme: SettingsValues): T {
  const primary = String(theme.primaryColor || "");
  const secondary = String(theme.secondaryColor || "");
  if (!primary && !secondary) return settings;
  return {
    ...settings,
    colors: {
      ...settings.colors,
      ...(primary ? { primary } : {}),
      ...(secondary ? { secondary } : {}),
    },
  };
}

/** Color of the accent word in section headings. */
export function headingColor(settings: ColoredSettings, theme: SettingsValues): string {
  return String(theme.headingColor || "") || settings?.colors?.primary || "#000000";
}
