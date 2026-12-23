import type { Backdrop } from "../backdrop/backdrop";
import type { IGlassOptics, IRect } from "../interface";

interface IFrameTally {
  frames: number;
  draws: number;
  uploads: number;
  cpu: number;
  since: number;
}

type TUniforms = Record<string, WebGLUniformLocation | null>;

interface IGlassStats {
  fps: number;
  draws: number;
  uploads: number;
  cpu: number;
  views: number;
}

interface ITextureRecord {
  texture: WebGLTexture;
  version: number;
  width: number;
  height: number;
  maxLod: number;
}

interface IViewOptions {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  backdrop: () => Backdrop | null;
  optics?: IGlassOptics;
  live?: boolean;
}

interface IView {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  style: CSSStyleDeclaration;
  backdrop: () => Backdrop | null;
  optics: IGlassOptics;
  margin: number;
  opticsVersion: number;
  live: boolean;
  visible: boolean;
  dirty: boolean;
  key: Float64Array;
  observer: IntersectionObserver;
}

type TGlassScheduler = (callback: () => void) => void;

interface IGlassLayerSource {
  texture: WebGLTexture;
  width: number;
  height: number;
  maxLod: number;
  version: number;
  box: IRect;
}

interface IGlassLayerFrame {
  readonly gl: WebGL2RenderingContext;
  source(backdrop: Backdrop): IGlassLayerSource | null;
  target(width: number, height: number): void;
  present(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

interface IGlassLayer {
  backdrops(): Iterable<Backdrop>;
  render(frame: IGlassLayerFrame): boolean;
  reset(): void;
}

interface IGlassViewHandle {
  setOptics(optics: IGlassOptics): void;
  setLive(live: boolean): void;
  invalidate(): void;
  destroy(): void;
}

export {
  type IFrameTally,
  type IGlassLayer,
  type IGlassLayerFrame,
  type IGlassLayerSource,
  type IGlassStats,
  type IGlassViewHandle,
  type ITextureRecord,
  type IView,
  type IViewOptions,
  type TGlassScheduler,
  type TUniforms,
};
