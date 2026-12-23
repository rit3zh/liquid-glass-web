import type { MotionValue } from "motion/react";
import type { ComponentProps } from "react";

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

export { type IDocsRail, type IHoverPill };
