import { SpringSpec } from "../primitives/spring-spec";
import type { ITabBarGeometry } from "../tabs/interface";

const TAB_BAR_MARGIN = 28;

const TAB_BAR_DEFAULT_INTERVAL: number = 1 / 60;

const TAB_BAR_MAX_SKIPPED_FRAMES = 2.5;
const TAB_BAR_MAX_DENSITY = 3;
const TAB_BAR_SOURCE_SCALE = 0.16;

const TAB_BAR_TRACK_FILL: [number, number, number] = [0.47, 0.47, 0.5];

const TAB_BAR_TRACK_FILL_ALPHA = 0.12;
const TAB_BAR_TAP_SLOP = 6;

const TAB_BAR_GEOMETRY: ITabBarGeometry = {
  inset: 4,
  equal: false,
  growX: 16,
  growY: 16,
  puff: null,
  edgeTravel: 0,
};

const TAB_BAR_HOVER_IN: SpringSpec = new SpringSpec(1, 0.18);

const TAB_BAR_HOVER_OUT: SpringSpec = new SpringSpec(1, 0.3);

export {
  TAB_BAR_DEFAULT_INTERVAL,
  TAB_BAR_GEOMETRY,
  TAB_BAR_HOVER_IN,
  TAB_BAR_HOVER_OUT,
  TAB_BAR_MARGIN,
  TAB_BAR_MAX_DENSITY,
  TAB_BAR_MAX_SKIPPED_FRAMES,
  TAB_BAR_SOURCE_SCALE,
  TAB_BAR_TAP_SLOP,
  TAB_BAR_TRACK_FILL,
  TAB_BAR_TRACK_FILL_ALPHA,
};
