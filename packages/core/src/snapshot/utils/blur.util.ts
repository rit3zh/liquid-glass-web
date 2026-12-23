import type { IRect } from "../../interface";
import type { TRadius } from "../interface";
import { pixelBox } from "./region.util";

let scratch: HTMLCanvasElement | undefined;

function blurBackdrop(
  ctx: CanvasRenderingContext2D,
  box: IRect,
  radius: TRadius,
  blur: number,
) {
  const pixels: IRect | null = pixelBox(ctx, box);
  if (!pixels) {
    return;
  }
  const { x, y, w, h }: IRect = pixels;
  const scale: number = ctx.getTransform().a;
  const pad: number = Math.ceil(blur * scale * 3);
  const width: number = w + 2 * pad;
  scratch ??= document.createElement("canvas");
  scratch.width = width;
  scratch.height = h + 2 * pad;
  const copy: CanvasRenderingContext2D | null = scratch.getContext("2d");
  if (!copy) {
    return;
  }
  copy.imageSmoothingEnabled = false;
  copy.drawImage(ctx.canvas, x, y, w, h, pad, pad, w, h);
  copy.drawImage(scratch, pad, pad, 1, h, 0, pad, pad, h);
  copy.drawImage(scratch, pad + w - 1, pad, 1, h, pad + w, pad, pad, h);
  copy.drawImage(scratch, 0, pad, width, 1, 0, 0, width, pad);
  copy.drawImage(scratch, 0, pad + h - 1, width, 1, 0, pad + h, width, pad);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, radius);
  ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(x, y, w, h);
  ctx.filter = `blur(${blur * scale}px)`;
  ctx.drawImage(scratch, x - pad, y - pad);
  ctx.restore();
}

export { blurBackdrop };
