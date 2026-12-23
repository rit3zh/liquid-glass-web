import { SpringSpec } from "../primitives/spring-spec";

const SLIDER_MARGIN_X = 96;
const SLIDER_MARGIN_Y = 40;
const SLIDER_THUMB_WIDTH = 37;
const SLIDER_THUMB_HEIGHT = 24;
const SLIDER_TRACK_HEIGHT = 6;
const SLIDER_LIFT_GROWTH = 0.55;
const SLIDER_STRETCH_EXTENT = 50;
const SLIDER_RUBBER_BAND = 0.55;
const SLIDER_MINIMUM_LIFT_SECONDS = 0.22;
const SLIDER_MAX_DENSITY = 3;

const SLIDER_DEFAULT_INTERVAL: number = 1 / 60;

const SLIDER_LIFT: SpringSpec = new SpringSpec(
  0.625,
  (2 * Math.PI) / Math.sqrt(541.54208),
);

const SLIDER_UNLIFT: SpringSpec = new SpringSpec(
  0.7,
  (2 * Math.PI) / Math.sqrt(157.91367),
);

const SLIDER_SETTLE: SpringSpec = new SpringSpec(
  1,
  (2 * Math.PI) / Math.sqrt(246.7401),
);

const SLIDER_CATCH_UP: SpringSpec = new SpringSpec(1, 0.14);

const SLIDER_STRETCH_SETTLE: SpringSpec = new SpringSpec(
  0.7,
  (2 * Math.PI) / Math.sqrt(157.91367),
);

export {
  SLIDER_CATCH_UP,
  SLIDER_DEFAULT_INTERVAL,
  SLIDER_LIFT,
  SLIDER_LIFT_GROWTH,
  SLIDER_MARGIN_X,
  SLIDER_MARGIN_Y,
  SLIDER_MAX_DENSITY,
  SLIDER_MINIMUM_LIFT_SECONDS,
  SLIDER_RUBBER_BAND,
  SLIDER_SETTLE,
  SLIDER_STRETCH_EXTENT,
  SLIDER_STRETCH_SETTLE,
  SLIDER_THUMB_HEIGHT,
  SLIDER_THUMB_WIDTH,
  SLIDER_TRACK_HEIGHT,
  SLIDER_UNLIFT,
};
