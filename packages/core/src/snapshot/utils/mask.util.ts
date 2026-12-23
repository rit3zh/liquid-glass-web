import {
  SNAPSHOT_CLIP_INSET_PATTERN,
  SNAPSHOT_CLIP_PATH_PATTERN,
  SNAPSHOT_MASK_CALC_PATTERN,
  SNAPSHOT_MASK_POSITION_PATTERN,
  SNAPSHOT_MASK_SIDEWAYS_PATTERN,
} from "../../constants/snapshot.const";
import type { IRect } from "../../interface";
import type { TBackgroundImage, TGradient } from "../interface";
import { lengthOf, splitTop } from "./css.util";
import { fillGradient } from "./gradient.util";
import { parseImage } from "./parse-image.util";
import { pixelBox } from "./region.util";

const maskLayers: Array<[HTMLCanvasElement, HTMLCanvasElement]> = [];

let maskDepth: number = 0;

function insetShape(value: string, box: IRect): Path2D {
  const [sides, round = ""]: Array<string> = value.split(/\s+round\s+/);
  const [first, second = first, third = first, fourth = second]: Array<string> =
    sides.trim().split(/\s+/);
  const top: number = lengthOf(first, box.h);
  const right: number = lengthOf(second, box.w);
  const bottom: number = lengthOf(third, box.h);
  const left: number = lengthOf(fourth, box.w);
  const w: number = Math.max(0, box.w - left - right);
  const h: number = Math.max(0, box.h - top - bottom);
  const radius: number = round
    ? lengthOf(round.trim().split(/\s+/)[0], Math.min(w, h))
    : 0;
  const shape: Path2D = new Path2D();
  shape.roundRect(
    box.x + left,
    box.y + top,
    w,
    h,
    Math.min(radius, w / 2, h / 2),
  );
  return shape;
}

function clipShape(value: string, box: IRect): Path2D | null {
  if (!value || value === "none") {
    return null;
  }
  const path: RegExpExecArray | null = SNAPSHOT_CLIP_PATH_PATTERN.exec(value);
  if (path) {
    const shape: Path2D = new Path2D();
    shape.addPath(new Path2D(path[1]), new DOMMatrix().translate(box.x, box.y));
    return shape;
  }
  const inset: RegExpExecArray | null = SNAPSHOT_CLIP_INSET_PATTERN.exec(value);
  return inset ? insetShape(inset[1], box) : null;
}

function maskOf(style: CSSStyleDeclaration, box: IRect): TGradient | null {
  const value: string = style.maskImage || style.webkitMaskImage;
  if (!value || value === "none" || !value.includes("gradient(")) {
    return null;
  }
  if (splitTop(value, ",").length !== 1) {
    return null;
  }
  const size: string = style.maskSize || "auto";
  const place: string = style.maskPosition || "0% 0%";
  if (
    (size !== "auto" && size !== "auto auto") ||
    !SNAPSHOT_MASK_POSITION_PATTERN.test(place)
  ) {
    return null;
  }
  const span: number = SNAPSHOT_MASK_SIDEWAYS_PATTERN.test(value)
    ? box.w
    : box.h;
  const text: string = value.replaceAll(
    SNAPSHOT_MASK_CALC_PATTERN,
    (_: string, share: string, sign: string, px: string): string =>
      `${(span * Number(share)) / 100 + (sign === "-" ? -1 : 1) * Number(px)}px`,
  );
  if (text.includes("calc(")) {
    return null;
  }
  const image: TBackgroundImage | null = parseImage(text, style.color);
  return image && image.kind !== "url" ? image : null;
}

function layerContext(
  canvas: HTMLCanvasElement,
  { w, h }: IRect,
): CanvasRenderingContext2D | null {
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d");
}

function weigh(
  ctx: CanvasRenderingContext2D,
  mode: GlobalCompositeOperation,
  mask: TGradient,
  box: IRect,
  matrix: DOMMatrix,
  pixels: IRect,
) {
  ctx.globalCompositeOperation = mode;
  ctx.setTransform(
    matrix.a,
    0,
    0,
    matrix.d,
    matrix.e - pixels.x + box.x * matrix.a,
    matrix.f - pixels.y + box.y * matrix.d,
  );
  fillGradient(ctx, mask, box.w, box.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
}

function paintMasked(
  ctx: CanvasRenderingContext2D,
  box: IRect,
  mask: TGradient,
  paint: VoidFunction,
) {
  const matrix: DOMMatrix = ctx.getTransform();
  const pixels: IRect | null = pixelBox(ctx, box);
  if (!pixels) {
    return;
  }
  const { x, y, w, h }: IRect = pixels;
  maskLayers[maskDepth] ??= [
    document.createElement("canvas"),
    document.createElement("canvas"),
  ];
  const [beforeCanvas, afterCanvas]: [HTMLCanvasElement, HTMLCanvasElement] =
    maskLayers[maskDepth];
  const before: CanvasRenderingContext2D | null = layerContext(
    beforeCanvas,
    pixels,
  );
  const after: CanvasRenderingContext2D | null = layerContext(
    afterCanvas,
    pixels,
  );
  if (!before || !after) {
    paint();
    return;
  }
  before.drawImage(ctx.canvas, x, y, w, h, 0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  maskDepth++;
  try {
    paint();
  } finally {
    maskDepth--;
    ctx.restore();
  }
  after.drawImage(ctx.canvas, x, y, w, h, 0, 0, w, h);
  try {
    weigh(before, "destination-out", mask, box, matrix, pixels);
    weigh(after, "destination-in", mask, box, matrix, pixels);
  } catch {
    return;
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.clearRect(x, y, w, h);
  ctx.drawImage(beforeCanvas, x, y);
  ctx.globalCompositeOperation = "lighter";
  ctx.drawImage(afterCanvas, x, y);
  ctx.restore();
}

export { clipShape, maskOf, paintMasked };
