import type { TRgba } from "../interface";

type TSwitchColorScheme = "light" | "dark" | "auto";

interface ISwitchOptions {
  checked: boolean;
  disabled: boolean;
  colorScheme: TSwitchColorScheme;
  on: TRgba | null;
  off: TRgba | null;
  thumb: TRgba | null;
  onCheckedChange: (checked: boolean) => void;
}

interface ISwitchDrag {
  id: number;
  startX: number;
  startFraction: number;
  moved: boolean;
}

export { type ISwitchDrag, type ISwitchOptions, type TSwitchColorScheme };
