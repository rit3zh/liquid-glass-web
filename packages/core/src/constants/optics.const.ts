import type { IGlassOptics, TGlassVariant } from "../interface";

const GLASS_RADIAL_OPTICS: Omit<IGlassOptics, "blur" | "noise"> = {
  model: "radial",
  saturation: 1,
  a: 0.7,
  b: 2.3,
  c: 5.2,
  d: 6.9,
  power: 1,
  dispersion: 0,
  glowWeight: 0.3,
  glowBias: 0,
  glowEdge0: 0.06,
  glowEdge1: 0,
  glowAngle: 0.5,
  zoom: 1,
  edge: 0,
  falloff: 1,
  fringe: 0,
  tint: [1, 1, 1, 0],
  light: 0,
  shadow: 0,
  shadowBlur: 0,
  shadowOffset: 0,
  reference: 0,
};

const GLASS_VARIANTS: Record<TGlassVariant, IGlassOptics> = {
  regular: { ...GLASS_RADIAL_OPTICS, blur: 4, noise: 0.06 },
  clear: { ...GLASS_RADIAL_OPTICS, blur: 0, noise: 0 },
  loupe: {
    ...GLASS_RADIAL_OPTICS,
    model: "edge",
    blur: 0,
    noise: 0,
    saturation: 1.15,
    zoom: 1.25,
    edge: 36,
    falloff: 14,
    fringe: 0.25,
    tint: [1, 1, 1, 0.06],
    light: 1,
    shadow: 0.22,
    shadowBlur: 24,
    shadowOffset: 8,
    reference: 220,
  },
};

const GLASS_VARIANT_NAMES: ReadonlyArray<TGlassVariant> = [
  "regular",
  "clear",
  "loupe",
];

export { GLASS_RADIAL_OPTICS, GLASS_VARIANT_NAMES, GLASS_VARIANTS };
