import type { ComponentProps } from "react";
import type { TSwitchColorScheme } from "@liquid-glass/core/switch";

interface ISwitch extends Omit<
  ComponentProps<"button">,
  "children" | "onChange" | "value" | "type"
> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  colorScheme?: TSwitchColorScheme;
  onColor?: string;
  offColor?: string;
  thumbColor?: string;
}

export { type ISwitch };
