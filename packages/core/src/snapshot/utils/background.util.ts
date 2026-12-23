import { SNAPSHOT_TILE_LIMIT } from "../../constants/snapshot.const";
import type { IRect } from "../../interface";
import type { IBackgroundPaint, TBackgroundImage } from "../interface";
import { lengthOf, placeOf, splitTop } from "./css.util";
import { fillGradient } from "./gradient.util";
import { imagesOf } from "./parse-image.util";
import { imageCopy, isClean, isLoaded } from "./source.util";

function tileSize(
  size: string,
  area: IRect,
  source: HTMLImageElement | null,
): [number, number] {
  const width: number = source ? source.naturalWidth : area.w;
  const height: number = source ? source.naturalHeight : area.h;
  if (size === "cover" || size === "contain") {
    const pick: (...values: Array<number>) => number =
      size === "cover" ? Math.max : Math.min;
    const scale: number = pick(area.w / width, area.h / height);
    return [width * scale, height * scale];
  }
  const [across = "auto", down = "auto"]: Array<string> = splitTop(size, " ");
  const ratio: number = width / height;
  const tileWidth: number =
    across === "auto" ? width : lengthOf(across, area.w);
  const tileHeight: number = down === "auto" ? height : lengthOf(down, area.h);
  if (source && across !== "auto" && down === "auto") {
    return [tileWidth, tileWidth / ratio];
  }
  if (source && across === "auto" && down !== "auto") {
    return [tileHeight * ratio, tileHeight];
  }
  return [tileWidth, tileHeight];
}

function tileRange(
  repeats: boolean,
  start: number,
  from: number,
  extent: number,
  tile: number,
): [number, number] {
  return repeats
    ? [
        Math.floor((from - start) / tile),
        Math.floor((from + extent - start - 0.01) / tile),
      ]
    : [0, 0];
}

function sourceOf(
  image: TBackgroundImage,
  onStale: VoidFunction | undefined,
): HTMLImageElement | null {
  if (image.kind !== "url") {
    return null;
  }
  const source: HTMLImageElement = imageCopy(image.src);
  return isLoaded(source, onStale) && isClean(source) ? source : null;
}

function paintLayer(
  ctx: CanvasRenderingContext2D,
  image: TBackgroundImage,
  index: number,
  { style, area, bounds, onStale }: IBackgroundPaint,
) {
  const source: HTMLImageElement | null = sourceOf(image, onStale);
  if (image.kind === "url" && !source) {
    return;
  }
  const sizes: Array<string> = splitTop(style.backgroundSize, ",");
  const positions: Array<string> = splitTop(style.backgroundPosition, ",");
  const repeats: Array<string> = splitTop(style.backgroundRepeat, ",");
  const [width, height]: [number, number] = tileSize(
    sizes[index % sizes.length] ?? "auto",
    area,
    source,
  );
  if (!(width >= 0.5 && height >= 0.5)) {
    return;
  }
  const [offsetX, offsetY]: [number, number] = placeOf(
    positions[index % positions.length] ?? "0% 0%",
    area.w - width,
    area.h - height,
  );
  const repeat: string = repeats[index % repeats.length] ?? "repeat";
  const [repeatX, repeatY = repeatX]: Array<string> = repeat.split(" ");
  const startX: number = area.x + offsetX;
  const startY: number = area.y + offsetY;
  const [firstX, lastX]: [number, number] = tileRange(
    repeat !== "repeat-y" && repeatX !== "no-repeat",
    startX,
    bounds.x,
    bounds.w,
    width,
  );
  const [firstY, lastY]: [number, number] = tileRange(
    repeat !== "repeat-x" && repeatY !== "no-repeat",
    startY,
    bounds.y,
    bounds.h,
    height,
  );
  if ((lastX - firstX + 1) * (lastY - firstY + 1) > SNAPSHOT_TILE_LIMIT) {
    return;
  }
  try {
    for (let row: number = firstY; row <= lastY; row++) {
      for (let column: number = firstX; column <= lastX; column++) {
        ctx.save();
        ctx.translate(startX + column * width, startY + row * height);
        if (source) {
          ctx.drawImage(source, 0, 0, width, height);
        } else if (image.kind !== "url") {
          fillGradient(ctx, image, width, height);
        }
        ctx.restore();
      }
    }
  } catch {
    ctx.restore();
  }
}

function paintBackgrounds(
  ctx: CanvasRenderingContext2D,
  paint: IBackgroundPaint,
) {
  const images: Array<TBackgroundImage | null> = imagesOf(paint.style);
  for (let index: number = images.length - 1; index >= 0; index--) {
    const image: TBackgroundImage | null = images[index];
    if (image) {
      paintLayer(ctx, image, index, paint);
    }
  }
}

export { paintBackgrounds };
