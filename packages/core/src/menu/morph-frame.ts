import { RectF } from "../primitives/rect";

class MorphFrame {
  readonly bounds: RectF = new RectF();
  radiusX: number = 0;
  radiusY: number = 0;
  contentProgress: number = 0;
  rowsOpacity: number = 0;
  readonly sourceLobe: RectF = new RectF();
  sourceRadius: number = 0;
  smoothing: number = 0;
  sourceOpacity: number = 1;
  sourceBlur: number = 0;
  sourceZoom: number = 1;
  contentBlur: number = 0;
  contentZoom: number = 1;
  portalBlur: number = 0;
  clarity: number = 0;
  lensHeight: number = 0;
  lensAmount: number = 0;
}

export { MorphFrame };
