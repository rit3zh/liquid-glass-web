import type { TRgba } from "../interface";

const TAB_RENDERER_IDLE_DARK: [TRgba, TRgba, TRgba] = [
  [0.85, 0, 0, 0.15],
  [0, 0.85, 0, 0.15],
  [0, 0, 0.85, 0.15],
];

const TAB_RENDERER_IDLE_LIGHT: [TRgba, TRgba, TRgba] = [
  [1.1851, -0.0502, -0.005, -0.2],
  [-0.0149, 1.1499, -0.0051, -0.2],
  [-0.0149, -0.05, 1.1949, -0.2],
];

const TAB_RENDERER_THUMB_DARK: [TRgba, TRgba, TRgba] = [
  [0.75, 0, 0, 0.25],
  [0, 0.75, 0, 0.25],
  [0, 0, 0.75, 0.25],
];

const TAB_RENDERER_THUMB_LIGHT: [TRgba, TRgba, TRgba] = [
  [0.06, 0, 0, 0.94],
  [0, 0.06, 0, 0.94],
  [0, 0, 0.06, 0.94],
];

export {
  TAB_RENDERER_IDLE_DARK,
  TAB_RENDERER_IDLE_LIGHT,
  TAB_RENDERER_THUMB_DARK,
  TAB_RENDERER_THUMB_LIGHT,
};
