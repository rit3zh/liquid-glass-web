import type { LayerTexture } from "../primitives/layer-texture";
import type { RectF } from "../primitives/rect";
import type { TRgba } from "../interface";
import type { MenuAnchor } from "./anchor";
import type { MenuRow } from "./menu-row";

interface IMenuAnchorOptions {
  items: Array<IMenuRowItem>;
  glass: boolean;
  cornerRadius?: number;
  colorScheme: TMenuColorScheme;
  menuWidth?: number;
  fontFamily?: string;
  alignment: TMenuAlignment;
  config: IResolvedMenuConfig;
  triggerConfig: IResolvedTriggerConfig;
  onSelect: (event: IMenuSelectEvent) => void;
  onOpenChange: (open: boolean) => void;
  iconElement: (slot: number) => HTMLElement | null;
}

type TMenuIconBuilder = (path: Path2D) => void;

interface IMenuOrigin {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface IPlateColors {
  inner: TRgba;
  outer: TRgba;
}

interface IPlate extends IPlateColors {
  rect: RectF;
  lightX: number;
  reach: number;
}

interface IMenuForeground {
  warp: boolean;
  rows: LayerTexture | null;
  rowsMap: [number, number, number, number];
  rowsAlpha: number;
  rowsSigma: number;
  plate: IPlate | null;
  trigger: LayerTexture | null;
  triggerMap: [number, number, number, number];
  triggerAlpha: number;
  triggerSigma: number;
  triggerInside: boolean;
}

interface IMenuSessionHost {
  readonly density: number;
  anchorRect(anchor: MenuAnchor, out: RectF): void;
  requestClose(): void;
  invalidate(): void;
  haptic(): void;
  onHighlight(row: MenuRow | null): void;
}

type TMenuScheme = "light" | "dark";

type TMenuColorScheme = "auto" | TMenuScheme;

type TMenuAlignment = "auto" | "start" | "center" | "end";

type TMenuMorphOrigin = "trigger" | "press";

type TMenuIconName =
  | "check"
  | "grid"
  | "list"
  | "plus"
  | "filter"
  | "ellipsis"
  | "trash"
  | "share"
  | "pencil"
  | "copy"
  | "heart"
  | "folder"
  | "sort"
  | "clock";

interface IMenuConfig {
  blur?: number;
  morphBlur?: number;
  tintColor?: string;
  tintOpacity?: number;
  saturation?: number;
  refraction?: number;
  rim?: number;
  shine?: number;
  highlightOpacity?: number;
  jelly?: number;
  speed?: number;
}

interface IMenuShrink {
  duration?: number;
  damping?: number;
  scale?: number;
}

interface IMenuAbsorb {
  duration?: number;
  damping?: number;
}

interface IMenuTriggerConfig {
  morphOrigin?: TMenuMorphOrigin;
  shrink?: IMenuShrink;
  absorb?: IMenuAbsorb;
  blur?: number;
  tintColor?: string;
  tintOpacity?: number;
  saturation?: number;
  refraction?: number;
  rim?: number;
  shine?: number;
  jelly?: number;
}

interface IMenuRowItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: TMenuIconName;
  iconPath?: string;
  iconSlot?: number;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  keepOpen?: boolean;
  separator?: boolean;
  heading?: boolean;
}

interface IMenuSelectEvent {
  id: string;
  index: number;
  title: string;
}

interface IResolvedMenuConfig {
  blur: number;
  morphBlur: number;
  tintColor: [number, number, number] | null;
  tintOpacity: number | null;
  saturation: number;
  refraction: number;
  rim: number;
  shine: number;
  highlightOpacity: number;
  jelly: number;
  speed: number;
}

interface IResolvedTriggerConfig {
  morphOrigin: TMenuMorphOrigin;
  shrink: IMenuShrink | null;
  absorb: IMenuAbsorb | null;
  blur: number;
  tintColor: [number, number, number] | null;
  tintOpacity: number | null;
  saturation: number;
  refraction: number;
  rim: number;
  shine: number;
  jelly: number;
}

export {
  type IMenuAbsorb,
  type IMenuAnchorOptions,
  type IMenuConfig,
  type IMenuForeground,
  type IMenuOrigin,
  type IMenuRowItem,
  type IMenuSelectEvent,
  type IMenuSessionHost,
  type IMenuShrink,
  type IMenuTriggerConfig,
  type IPlate,
  type IPlateColors,
  type IResolvedMenuConfig,
  type IResolvedTriggerConfig,
  type TMenuAlignment,
  type TMenuColorScheme,
  type TMenuIconBuilder,
  type TMenuIconName,
  type TMenuMorphOrigin,
  type TMenuScheme,
};
