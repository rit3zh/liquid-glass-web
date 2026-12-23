import { darkQuery } from "../../utils/media-query.util";
import type { IGlassShape, TGlassColorScheme } from "../interface";

function isDark(shape: IGlassShape): boolean {
  const scheme: TGlassColorScheme = shape.options.colorScheme ?? "auto";
  if (scheme !== "auto") {
    return scheme === "dark";
  }
  const css: string = shape.style.colorScheme;
  const dark: boolean = css.includes("dark");
  return dark && css.includes("light") ? (darkQuery?.matches ?? false) : dark;
}

export { isDark };
