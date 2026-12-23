import { RectF } from "../primitives/rect";
import type { IResolvedMenuConfig, IResolvedTriggerConfig } from "./interface";

class SurfaceState {
  readonly incoming: RectF = new RectF();
  readonly captureBounds: RectF = new RectF();
  lockedFieldStep: number = 0;
  radiusX: number = 0;
  radiusY: number = 0;
  readonly source: RectF = new RectF();
  hasSource: boolean = false;
  sourceRadius: number = 0;
  smoothing: number = 0;
  lensHeight: number = 0;
  lensAmount: number = 0;
  materialProgress: number = 0;
  surfaceOpacity: number = 1;
  dark: boolean = true;
  pressX: number = 0;
  pressY: number = 0;
  pressRadius: number = 1;
  poolGain: number = 0;
  pressLift: number = 0;
  rimLift: number = 0;
  touch: number = 0;
  clarity: number = 0;
  config!: IResolvedMenuConfig;
  trigger!: IResolvedTriggerConfig;
}

export { SurfaceState };
