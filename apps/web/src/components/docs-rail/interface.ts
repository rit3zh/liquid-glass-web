import type { IRailGlyphPart } from "@/constants/interface";

interface IDocsRail {
  pathname: string;
}

interface IRailGlyph {
  icon: string;
  parts: Array<IRailGlyphPart>;
  className?: string;
}

export { type IDocsRail, type IRailGlyph };
