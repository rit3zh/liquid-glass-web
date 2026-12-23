import type { BlurTarget } from "../primitives/blur-target";
import type { LayerTexture } from "../primitives/layer-texture";
import type { IGlassLayerSource } from "../engine/interface";
import type { ISurface, TRgba } from "../interface";
import type { MenuRenderer } from "../menu/renderer";
import type { SurfaceState } from "../menu/surface-state";
import type { TabRenderer } from "./renderer";

type TTabBarColorScheme = "light" | "dark" | "auto";

interface ITabBarGeometry {
  inset: number;
  equal: boolean;
  growX: number;
  growY: number;
  puff: number | null;
  edgeTravel: number;
}

interface ITabBarOptions {
  count: number;
  selected: number;
  colorScheme: TTabBarColorScheme;
  accent: TRgba | null;
  content: TRgba | null;
  blur: number;
  refraction: number;
  onSelect: (index: number) => void;
  geometry?: ITabBarGeometry;
  slot: (index: number, selected: boolean) => HTMLElement | null;
}

interface ITabDrag {
  id: number;
  startX: number;
  anchor: number;
  pressed: number;
  moved: boolean;
}

interface IFlexSpec {
  minScale: number;
  maxScale: number;
  scalePoints: number;
  normalization: number;
}

interface ITabLens {
  visible: boolean;
  centerX: number;
  centerY: number;
  halfWidth: number;
  halfHeight: number;
  height: number;
  lift: number;
}

interface ITabDraw {
  surface: ISurface;
  source: IGlassLayerSource;
  glass: SurfaceState;
  blur: BlurTarget;
  layers: BlurTarget;
  rowNormal: LayerTexture;
  rowSelected: LayerTexture;
  rowWidth: number;
  rowHeight: number;
  barCenterX: number;
  barCenterY: number;
  puff: number;
  firstTab: number;
  step: number;
  count: number;
  sourceScale: number;
  accent: TRgba;
  content: TRgba;
  hoverIndex: number;
  hover: number;
  lens: ITabLens;
  highlight: number;
  dark: boolean;
  segmented: boolean;
}

interface ITabRenderers {
  menu: MenuRenderer;
  tabs: TabRenderer;
}

export {
  type IFlexSpec,
  type ITabBarGeometry,
  type ITabBarOptions,
  type ITabDrag,
  type ITabDraw,
  type ITabLens,
  type ITabRenderers,
  type TTabBarColorScheme,
};
