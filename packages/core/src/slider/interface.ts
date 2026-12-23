import type { Program } from "../primitives/program";
import type { TRgba } from "../interface";

type TSliderColorScheme = "light" | "dark" | "auto";

interface ISliderOptions {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  colorScheme: TSliderColorScheme;
  fill: TRgba | null;
  track: TRgba | null;
  thumb: TRgba | null;
  onValueChange: (value: number) => void;
  onValueCommit: (value: number) => void;
  minimumSymbol: () => HTMLElement | null;
  maximumSymbol: () => HTMLElement | null;
  minimumSource: () => HTMLElement | null;
  maximumSource: () => HTMLElement | null;
}

interface ISliderDrag {
  id: number;
  startX: number;
  startProgress: number;
  catching: boolean;
  start: number;
  moved: boolean;
  original: number;
}

interface ISliderRenderer {
  program: Program;
  vao: WebGLVertexArrayObject | null;
}

type TSliderEnd = [
  symbol: HTMLElement | null,
  offset: number,
  bounce: number,
  name: "uMaximum" | "uMinimum",
];

export {
  type ISliderDrag,
  type ISliderOptions,
  type ISliderRenderer,
  type TSliderColorScheme,
  type TSliderEnd,
};
