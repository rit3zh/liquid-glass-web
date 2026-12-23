import type { IRect } from "../../interface";
import type { IBounds } from "../interface";

function overlaps(rect: DOMRect, bounds: IBounds): boolean {
  return (
    rect.right > bounds.left &&
    rect.left < bounds.right &&
    rect.bottom > bounds.top &&
    rect.top < bounds.bottom
  );
}

function pixelBox(ctx: CanvasRenderingContext2D, box: IRect): IRect | null {
  const matrix: DOMMatrix = ctx.getTransform();
  const x: number = Math.max(0, Math.floor(box.x * matrix.a + matrix.e));
  const y: number = Math.max(0, Math.floor(box.y * matrix.d + matrix.f));
  const w: number =
    Math.min(
      ctx.canvas.width,
      Math.ceil((box.x + box.w) * matrix.a + matrix.e),
    ) - x;
  const h: number =
    Math.min(
      ctx.canvas.height,
      Math.ceil((box.y + box.h) * matrix.d + matrix.f),
    ) - y;
  return w < 1 || h < 1 ? null : { x, y, w, h };
}

export { overlaps, pixelBox };
