import type { IPropDefinition } from "@/components/prose/interface";

const OPTICS_PAGE_CODE = `import { GLASS_VARIANTS } from '@liquid-glass/core';

GLASS_VARIANTS.loupe.zoom; // 1.25

<GlassLens variant="clear" optics={{ dispersion: 0.6, glowWeight: 0.5 }} />`;

const OPTICS_PAGE_SHARED_PROPS: Array<IPropDefinition> = [
  {
    name: "model",
    type: '"radial" | "edge"',
    description: "Which refraction to use.",
  },
  {
    name: "blur",
    type: "number",
    default: "4 / 0 / 0",
    description: "Frost: the Gaussian sigma of the blur of what is behind.",
  },
  {
    name: "noise",
    type: "number",
    default: "0.06 / 0 / 0",
    description: "Grain laid over the glass.",
  },
  {
    name: "saturation",
    type: "number",
    default: "1 / 1 / 1.15",
    description: "Saturation of what is seen through.",
  },
  {
    name: "shadow",
    type: "number",
    default: "0 / 0 / 0.22",
    description: "Drop shadow opacity.",
  },
  {
    name: "shadowBlur",
    type: "number",
    default: "0 / 0 / 24",
    description: "Drop shadow blur.",
  },
  {
    name: "shadowOffset",
    type: "number",
    default: "0 / 0 / 8",
    description: "Drop shadow offset, downward.",
  },
  {
    name: "reference",
    type: "number",
    default: "0 / 0 / 220",
    description:
      "Above 0, edge, falloff and the shadow are given for glass this many px across its shorter side, and scale with its size.",
  },
];

const OPTICS_PAGE_RADIAL_PROPS: Array<IPropDefinition> = [
  {
    name: "a, b, c, d",
    type: "number",
    default: "0.7, 2.3, 5.2, 6.9",
    description:
      "The shape of f(x): how far in the bending reaches, and how steeply.",
  },
  {
    name: "power",
    type: "number",
    default: "1",
    description: "Raises f(x): higher pulls the interior harder.",
  },
  {
    name: "dispersion",
    type: "number",
    default: "0",
    description: "Chromatic split where the glass bends.",
  },
  {
    name: "glowWeight",
    type: "number",
    default: "0.3",
    description: "Strength of the light along the rim.",
  },
  {
    name: "glowBias",
    type: "number",
    default: "0",
    description: "Light added everywhere.",
  },
  {
    name: "glowEdge0, glowEdge1",
    type: "number",
    default: "0.06, 0",
    description: "Where the rim light fades in, as a smoothstep.",
  },
  {
    name: "glowAngle",
    type: "number",
    default: "0.5",
    description: "Radians. 0.5 lights the upper left.",
  },
];

const OPTICS_PAGE_EDGE_PROPS: Array<IPropDefinition> = [
  {
    name: "zoom",
    type: "number",
    default: "1.25",
    description: "Magnification of the whole view.",
  },
  {
    name: "edge",
    type: "number",
    default: "36",
    description: "How far the rim pulls the backdrop in, at the very edge.",
  },
  {
    name: "falloff",
    type: "number",
    default: "14",
    description: "How quickly that pull dies away inward.",
  },
  {
    name: "fringe",
    type: "number",
    default: "0.25",
    description: "How widely the pull is split into a spectrum.",
  },
  {
    name: "tint",
    type: "[r, g, b, amount]",
    default: "[1, 1, 1, 0.06]",
    description: "A colour laid over the glass, channels 0 to 1.",
  },
  {
    name: "light",
    type: "number",
    default: "1",
    description: "The hairline of light along the rim.",
  },
];

export {
  OPTICS_PAGE_CODE,
  OPTICS_PAGE_EDGE_PROPS,
  OPTICS_PAGE_RADIAL_PROPS,
  OPTICS_PAGE_SHARED_PROPS,
};
