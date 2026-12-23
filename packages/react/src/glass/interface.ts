import type { MotionProps, MotionValue } from "motion/react";
import type { ComponentProps, CSSProperties } from "react";
import type { IGlassOptics, TGlassVariant } from "@liquid-glass/core";
import type {
  TGlassColorScheme,
  TGlassMaterial,
} from "@liquid-glass/core/container";

interface IGlassBackdrop extends ComponentProps<"div"> {
  source?: "dom" | "media";
  live?: boolean;
}

interface IGlassContainer extends ComponentProps<"div"> {
  spacing?: number;
}

type TGlassOpticsInput = {
  [K in keyof IGlassOptics]?: IGlassOptics[K] | MotionValue<IGlassOptics[K]>;
};

type TGlassLensStyle = CSSProperties & Record<`--${string}`, string>;

interface IGlassLens extends ComponentProps<"div"> {
  variant?: TGlassVariant;
  optics?: TGlassOpticsInput;
  live?: boolean;
}

type TGlassViewStyle = CSSProperties &
  Record<`--${string}`, string | undefined>;

interface IGlassView extends ComponentProps<"div"> {
  variant?: TGlassMaterial;
  interactive?: boolean;
  colorScheme?: TGlassColorScheme;
  tint?: string;
  blur?: number;
  refraction?: number;
}

type TMotionGlassView = Omit<IGlassView, keyof MotionProps> & MotionProps;

type TMotionGlassLens = Omit<IGlassLens, keyof MotionProps> & MotionProps;

export {
  type IGlassBackdrop,
  type IGlassContainer,
  type IGlassLens,
  type IGlassView,
  type TGlassLensStyle,
  type TGlassOpticsInput,
  type TGlassViewStyle,
  type TMotionGlassLens,
  type TMotionGlassView,
};
