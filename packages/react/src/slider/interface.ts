import type { ComponentProps, ReactNode } from "react";
import type { TSliderColorScheme } from "@liquid-glass/core/slider";

interface ISlider extends Omit<
  ComponentProps<"div">,
  "children" | "onChange" | "defaultValue"
> {
  value: number;
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  colorScheme?: TSliderColorScheme;
  fillColor?: string;
  trackColor?: string;
  thumbColor?: string;
  minimumIcon?: ReactNode;
  maximumIcon?: ReactNode;
  valueText?: (value: number) => string;
}

interface ISliderStep {
  key: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

export { type ISlider, type ISliderStep };
