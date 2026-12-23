import type { SpringOptions } from "motion/react";

const FLIGHT_PATH_PLANE_PATH =
  "M 0 11.2 C -1.1 11.2 -1.75 10.1 -1.75 8.4 L -1.75 2.6 L -9.9 -0.9 C -10.6 -1.22 -10.85 -1.95 -10.55 -2.62 C -10.3 -3.18 -9.75 -3.4 -9.1 -3.18 L -1.75 -1.0 L -1.75 -6.3 L -4.5 -8.1 C -4.9 -8.35 -5.0 -8.82 -4.78 -9.22 C -4.58 -9.58 -4.18 -9.7 -3.78 -9.55 L 0 -8.5 L 3.78 -9.55 C 4.18 -9.7 4.58 -9.58 4.78 -9.22 C 5.0 -8.82 4.9 -8.35 4.5 -8.1 L 1.75 -6.3 L 1.75 -1.0 L 9.1 -3.18 C 9.75 -3.4 10.3 -3.18 10.55 -2.62 C 10.85 -1.95 10.6 -1.22 9.9 -0.9 L 1.75 2.6 L 1.75 8.4 C 1.75 10.1 1.1 11.2 0 11.2 Z";

const FLIGHT_PATH_ROW_PITCH = 40;
const FLIGHT_PATH_ROW_HEIGHT = 34;
const FLIGHT_PATH_TOP_STUB = 14;
const FLIGHT_PATH_RAIL_BASE_X = 14;
const FLIGHT_PATH_INDENT_STEP = 16;
const FLIGHT_PATH_LABEL_GAP = 22;
const FLIGHT_PATH_MAX_DEPTH = 4;
const FLIGHT_PATH_BEND_VERTICAL_PAD = 10;
const FLIGHT_PATH_CORNER_FILLET = 5.5;
const FLIGHT_PATH_NODE_RADIUS = 4.2;
const FLIGHT_PATH_CONTRAIL_SPAN = 60;

const FLIGHT_PATH_FLIGHT_SPRING: SpringOptions = {
  stiffness: 205,
  damping: 26,
  mass: 0.9,
};

const FLIGHT_PATH_HEADING_SPRING: SpringOptions = {
  stiffness: 280,
  damping: 26,
  mass: 0.65,
};

const FLIGHT_PATH_THEME_CSS = `
[data-flight-toc-root] {
  --toc-line-visited: #a1a1aa;
  --toc-line-future: #d4d4d8;
  --toc-node-visited: #71717a;
  --toc-node-future: #a1a1aa;
}
.dark [data-flight-toc-root] {
  --toc-line-visited: #434343;
  --toc-line-future: #434343;
  --toc-node-visited: #444444;
  --toc-node-future: #454545;
}
`;

export {
  FLIGHT_PATH_BEND_VERTICAL_PAD,
  FLIGHT_PATH_CONTRAIL_SPAN,
  FLIGHT_PATH_CORNER_FILLET,
  FLIGHT_PATH_FLIGHT_SPRING,
  FLIGHT_PATH_HEADING_SPRING,
  FLIGHT_PATH_INDENT_STEP,
  FLIGHT_PATH_LABEL_GAP,
  FLIGHT_PATH_MAX_DEPTH,
  FLIGHT_PATH_NODE_RADIUS,
  FLIGHT_PATH_PLANE_PATH,
  FLIGHT_PATH_RAIL_BASE_X,
  FLIGHT_PATH_ROW_HEIGHT,
  FLIGHT_PATH_ROW_PITCH,
  FLIGHT_PATH_THEME_CSS,
  FLIGHT_PATH_TOP_STUB,
};
