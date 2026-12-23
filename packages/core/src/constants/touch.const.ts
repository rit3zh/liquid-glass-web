import { SpringSpec } from "../primitives/spring-spec";

const TOUCH_SWELL = 16;
const TOUCH_SWELL_LARGE = 4;
const TOUCH_STRETCH = 0.0012;
const TOUCH_MAX_STRETCH = 0.14;
const TOUCH_LEAN = 0.9;
const TOUCH_LEAN_SWELL = 3;

const TOUCH_PRESS: SpringSpec = new SpringSpec(0.61, 0.255);

const TOUCH_PULL: SpringSpec = new SpringSpec(0.65, 0.25);

const TOUCH_LIGHT: SpringSpec = new SpringSpec(0.8, 0.16);

const TOUCH_GLOW_IN: SpringSpec = new SpringSpec(1, 0.1);

const TOUCH_GLOW_OUT: SpringSpec = new SpringSpec(1, 0.5);

const TOUCH_RELEASE_RESPONSE = 0.37;

export {
  TOUCH_GLOW_IN,
  TOUCH_GLOW_OUT,
  TOUCH_LEAN,
  TOUCH_LEAN_SWELL,
  TOUCH_LIGHT,
  TOUCH_MAX_STRETCH,
  TOUCH_PRESS,
  TOUCH_PULL,
  TOUCH_RELEASE_RESPONSE,
  TOUCH_STRETCH,
  TOUCH_SWELL,
  TOUCH_SWELL_LARGE,
};
