import type { MotionValue } from "motion/react";
import type { ComponentProps } from "react";
import type { IRailGlyphPart } from "@/constants/interface";

interface IHoverPill {
  follow: () => void;
  listProps: Pick<
    ComponentProps<"div">,
    "onPointerLeave" | "onPointerOver" | "ref"
  >;
  pillStyle: Record<
    "x" | "y" | "width" | "height" | "opacity",
    MotionValue<number>
  >;
}

interface IDocsRail {
  pathname: string;
}

interface IRailGlyph {
  icon: string;
  parts: Array<IRailGlyphPart>;
  className?: string;
}

export { type IDocsRail, type IHoverPill, type IRailGlyph };
