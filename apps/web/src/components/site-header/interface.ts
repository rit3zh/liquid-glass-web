import type { ReactNode } from "react";

interface ISiteHeader {
  children?: ReactNode;
  className?: string;
}

interface IThemeGlyph {
  dark: boolean;
}

interface IThemeDroplet extends IThemeGlyph {
  angle: number;
  delay: number;
}

export { type ISiteHeader, type IThemeDroplet, type IThemeGlyph };
