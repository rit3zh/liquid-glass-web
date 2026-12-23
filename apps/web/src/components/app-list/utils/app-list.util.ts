import type { CSSProperties } from "react";
import {
  APP_LIST_APPS,
  APP_LIST_GLYPHS,
  APP_LIST_LEAD_ROWS,
} from "@/constants/components/app-list.const";
import type { TApp } from "../interface";

function appGlyph(name: TApp): string {
  return (
    APP_LIST_GLYPHS[`/src/assets/symbols/apps/${APP_LIST_APPS[name][0]}.svg`] ??
    ""
  );
}

function riseStyle(index: number): CSSProperties {
  return {
    animationDelay: `${Math.min(index, APP_LIST_LEAD_ROWS + 2) * 22}ms`,
  };
}

export { appGlyph, riseStyle };
