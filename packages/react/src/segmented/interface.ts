import type { ComponentProps, ReactNode } from "react";
import type { TTabBarColorScheme } from "@liquid-glass/core/tabs";

interface ISegmentedControlItem {
  value: string;
  children: ReactNode;
  label?: string;
}

interface ISegmentedControl extends Omit<
  ComponentProps<"div">,
  "children" | "onChange"
> {
  value: string;
  onValueChange: (value: string) => void;
  colorScheme?: TTabBarColorScheme;
  contentColor?: string;
  accentColor?: string;
  height?: number;
  blur?: number;
  refraction?: number;
  disabled?: boolean;
  children?: ReactNode;
}

export { type ISegmentedControl, type ISegmentedControlItem };
