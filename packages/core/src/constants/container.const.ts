import { SpringSpec } from "../primitives/spring-spec";

const CONTAINER_BLUR: Record<"clear" | "regular", number> = {
  regular: 25,
  clear: 1.5,
};

const CONTAINER_SOFT_BLUR = 4;

const CONTAINER_PRESENCE: SpringSpec = new SpringSpec(1, 0.35);

const CONTAINER_MAX_DENSITY = 2;
const CONTAINER_MAX_SHAPES = 16;
const CONTAINER_SHADOW_REACH = 52;
const CONTAINER_EDGE_REACH = 12;
const CONTAINER_GRID = 16;

export {
  CONTAINER_BLUR,
  CONTAINER_EDGE_REACH,
  CONTAINER_GRID,
  CONTAINER_MAX_DENSITY,
  CONTAINER_MAX_SHAPES,
  CONTAINER_PRESENCE,
  CONTAINER_SHADOW_REACH,
  CONTAINER_SOFT_BLUR,
};
