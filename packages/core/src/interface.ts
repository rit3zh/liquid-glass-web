interface IRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface IPosition {
  x: number;
  y: number;
}

interface ILight extends IPosition {
  amount: number;
}

interface ISurface extends IPosition {
  width: number;
  height: number;
}

interface IGlassOptics {
  model: "radial" | "edge";
  blur: number;
  noise: number;
  saturation: number;

  a: number;
  b: number;
  c: number;
  d: number;
  power: number;
  dispersion: number;
  glowWeight: number;
  glowBias: number;
  glowEdge0: number;
  glowEdge1: number;
  glowAngle: number;

  zoom: number;
  edge: number;
  falloff: number;
  fringe: number;
  tint: [number, number, number, number];
  light: number;

  shadow: number;
  shadowBlur: number;
  shadowOffset: number;
  reference: number;
}

type TGlassVariant = "regular" | "clear" | "loupe";

type TRgba = [number, number, number, number];

export {
  type IGlassOptics,
  type ILight,
  type IPosition,
  type IRect,
  type ISurface,
  type TGlassVariant,
  type TRgba,
};
