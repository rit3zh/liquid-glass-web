import type { TCornerName, TSideName } from "../snapshot/interface";

const SNAPSHOT_CORNERS: ReadonlyArray<TCornerName> = [
  "TopLeft",
  "TopRight",
  "BottomRight",
  "BottomLeft",
];

const SNAPSHOT_SIDES: ReadonlyArray<TSideName> = [
  "Top",
  "Right",
  "Bottom",
  "Left",
];

const SNAPSHOT_SIDE_ANGLES: Record<string, number> = {
  t: 0,
  r: Math.PI / 2,
  b: Math.PI,
  l: Math.PI * 1.5,
};

const SNAPSHOT_COPY_LIMIT = 200;
const SNAPSHOT_PARSE_LIMIT = 300;
const SNAPSHOT_TILE_LIMIT = 400;
const SNAPSHOT_REPEAT_LIMIT = 200;

const SNAPSHOT_DASH: Array<number> = [4, 3];

const SNAPSHOT_FONT_PROBE = "Hgİş";
const SNAPSHOT_SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const SNAPSHOT_CLEAR_LEGACY_PATTERN: RegExp = /rgba\(.*,\s*0\)$/;

const SNAPSHOT_CLEAR_MODERN_PATTERN: RegExp = /\/\s*0\)$/;

const SNAPSHOT_RGB_PATTERN: RegExp =
  /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/;

const SNAPSHOT_COLOR_PATTERN: RegExp = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/;

const SNAPSHOT_CURRENT_COLOR_PATTERN: RegExp = /currentcolor/i;

const SNAPSHOT_CALC_PATTERN: RegExp = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/;

const SNAPSHOT_NUMBER_PATTERN: RegExp = /^-?[\d.]/;

const SNAPSHOT_STOP_PATTERN: RegExp = /^-?[\d.]+(%|px)$/;

const SNAPSHOT_URL_PATTERN: RegExp = /^url\((['"]?)(.*)\1\)$/;

const SNAPSHOT_GRADIENT_PATTERN: RegExp =
  /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/;

const SNAPSHOT_COLOR_SPACE_PATTERN: RegExp = /\bin\s+[\w-]+(\s+\w+\s+hue)?/i;

const SNAPSHOT_ANGLE_PATTERN: RegExp = /^-?[\d.]+(deg|grad|rad|turn)$/;

const SNAPSHOT_SHAPE_PATTERN: RegExp =
  /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/;

const SNAPSHOT_SIZE_PATTERN: RegExp = /-?[\d.]+(px|%)/g;

const SNAPSHOT_EXTENT_PATTERN: RegExp = /(closest|farthest)-(side|corner)/;

const SNAPSHOT_BLUR_PATTERN: RegExp = /blur\(([\d.]+)px\)/;

const SNAPSHOT_MASK_POSITION_PATTERN: RegExp = /^(0%|0px) (0%|0px)$/;

const SNAPSHOT_MASK_SIDEWAYS_PATTERN: RegExp =
  /gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/;

const SNAPSHOT_MASK_CALC_PATTERN: RegExp =
  /calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g;

const SNAPSHOT_CLIP_PATH_PATTERN: RegExp =
  /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s;

const SNAPSHOT_CLIP_INSET_PATTERN: RegExp = /^inset\((.*)\)$/s;

export {
  SNAPSHOT_ANGLE_PATTERN,
  SNAPSHOT_BLUR_PATTERN,
  SNAPSHOT_CALC_PATTERN,
  SNAPSHOT_CLEAR_LEGACY_PATTERN,
  SNAPSHOT_CLEAR_MODERN_PATTERN,
  SNAPSHOT_CLIP_INSET_PATTERN,
  SNAPSHOT_CLIP_PATH_PATTERN,
  SNAPSHOT_COLOR_PATTERN,
  SNAPSHOT_COLOR_SPACE_PATTERN,
  SNAPSHOT_COPY_LIMIT,
  SNAPSHOT_CORNERS,
  SNAPSHOT_CURRENT_COLOR_PATTERN,
  SNAPSHOT_DASH,
  SNAPSHOT_EXTENT_PATTERN,
  SNAPSHOT_FONT_PROBE,
  SNAPSHOT_GRADIENT_PATTERN,
  SNAPSHOT_MASK_CALC_PATTERN,
  SNAPSHOT_MASK_POSITION_PATTERN,
  SNAPSHOT_MASK_SIDEWAYS_PATTERN,
  SNAPSHOT_NUMBER_PATTERN,
  SNAPSHOT_PARSE_LIMIT,
  SNAPSHOT_REPEAT_LIMIT,
  SNAPSHOT_RGB_PATTERN,
  SNAPSHOT_SHAPE_PATTERN,
  SNAPSHOT_SIDE_ANGLES,
  SNAPSHOT_SIDES,
  SNAPSHOT_SIZE_PATTERN,
  SNAPSHOT_STOP_PATTERN,
  SNAPSHOT_SVG_NAMESPACE,
  SNAPSHOT_TILE_LIMIT,
  SNAPSHOT_URL_PATTERN,
};
