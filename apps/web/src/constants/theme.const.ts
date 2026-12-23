import type { TTheme } from "@/utils/interface";

const THEME_STORAGE_KEY = "theme";

const THEME_META_COLORS: Record<TTheme, string> = {
  light: "#ffffff",
  dark: "#000000",
};

export { THEME_META_COLORS, THEME_STORAGE_KEY };
