import type { TMenuIconColors } from "../menu/interface";
import type { TMenuScheme } from "@liquid-glass/core/menu";

const GLASS_MENU_ICON_COLORS: Record<TMenuScheme, TMenuIconColors> = {
  dark: { base: "rgba(255, 255, 255, 0.96)", destructive: "#FF5254" },
  light: { base: "rgba(0, 0, 0, 0.92)", destructive: "#DC1E30" },
};

export { GLASS_MENU_ICON_COLORS };
