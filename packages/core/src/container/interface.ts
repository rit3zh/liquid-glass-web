import type { Program } from "../primitives/program";
import type { Spring } from "../primitives/spring";
import type { TRgba } from "../interface";
import type { Frost } from "./frost";
import type { Touch } from "./touch";

type TGlassMaterial = "regular" | "clear" | "none";
type TGlassColorScheme = "auto" | "light" | "dark";

interface IGlassShapeOptions {
  variant: TGlassMaterial;
  tint: TRgba | null;
  blur?: number;
  refraction?: number;
  interactive?: boolean;
  colorScheme?: TGlassColorScheme;
}

interface IGlassShapeHandle {
  update(options: IGlassShapeOptions): void;
  remove(): void;
}

interface IGlassShape {
  element: HTMLElement;
  style: CSSStyleDeclaration;
  options: IGlassShapeOptions;
  touch: Touch | null;
  presence: Spring;
  material: "regular" | "clear";
}

interface IContainerRenderer {
  program: Program;
  frost: Frost;
  vao: WebGLVertexArrayObject | null;
}

interface IDrawnShape {
  shape: IGlassShape;
  rect: DOMRect;
  radius: [number, number];
  dark: boolean;
}

interface IOwnTransform {
  inline: [scale: string, translate: string];
  scale: [number, number];
  translate: [string, string];
}

interface IRegion {
  left: number;
  top: number;
  width: number;
  height: number;
}

export {
  type IContainerRenderer,
  type IDrawnShape,
  type IGlassShape,
  type IGlassShapeHandle,
  type IGlassShapeOptions,
  type IOwnTransform,
  type IRegion,
  type TGlassColorScheme,
  type TGlassMaterial,
};
