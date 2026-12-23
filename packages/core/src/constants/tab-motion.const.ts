import { SpringSpec } from "../primitives/spring-spec";

const TAB_MOTION_TRACKING_CENTER: SpringSpec = new SpringSpec(0.85, 0.2);

const TAB_MOTION_RESTING_CENTER: SpringSpec = new SpringSpec(0.85, 0.4);

const TAB_MOTION_TRACKING_WIDTH: SpringSpec = new SpringSpec(0.85, 0.3);

const TAB_MOTION_RESTING_WIDTH: SpringSpec = new SpringSpec(0.85, 0.6);

const TAB_MOTION_LENS_LIFT: SpringSpec = new SpringSpec(1, 0.25);

const TAB_MOTION_MINIMUM_LIFT_SECONDS = 0.22;

const TAB_MOTION_HIGHLIGHT_PRESS: SpringSpec = new SpringSpec(
  0.5,
  (2 * Math.PI) / Math.sqrt(300),
);

const TAB_MOTION_GLOW_IN: SpringSpec = new SpringSpec(
  1,
  (2 * Math.PI) / Math.sqrt(3947.8418),
);

const TAB_MOTION_GLOW_OUT: SpringSpec = new SpringSpec(
  1,
  (2 * Math.PI) / Math.sqrt(157.91367),
);

const TAB_MOTION_PANEL_SETTLE: SpringSpec = new SpringSpec(
  1,
  (2 * Math.PI) / Math.sqrt(300),
);

const TAB_MOTION_REFERENCE_FRAME: number = 1 / 60;

const TAB_MOTION_MAX_FRAME = 0.1;
const TAB_MOTION_SOFT_CLAMP_SLOPE = 0.55;

export {
  TAB_MOTION_GLOW_IN,
  TAB_MOTION_GLOW_OUT,
  TAB_MOTION_HIGHLIGHT_PRESS,
  TAB_MOTION_LENS_LIFT,
  TAB_MOTION_MAX_FRAME,
  TAB_MOTION_MINIMUM_LIFT_SECONDS,
  TAB_MOTION_PANEL_SETTLE,
  TAB_MOTION_REFERENCE_FRAME,
  TAB_MOTION_RESTING_CENTER,
  TAB_MOTION_RESTING_WIDTH,
  TAB_MOTION_SOFT_CLAMP_SLOPE,
  TAB_MOTION_TRACKING_CENTER,
  TAB_MOTION_TRACKING_WIDTH,
};
