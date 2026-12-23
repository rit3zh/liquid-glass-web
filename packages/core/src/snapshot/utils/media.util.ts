import { SNAPSHOT_SVG_NAMESPACE } from "../../constants/snapshot.const";
import { hasInlineStyle, isSvg } from "../../utils/dom.util";
import type { IRect } from "../../interface";
import type { IFittedPaint, ISvgImage, ISvgPaint } from "../interface";
import { isRounded } from "./corners.util";
import { placeOf } from "./css.util";
import { imageCopy, isClean, isLoaded } from "./source.util";

const svgImages: WeakMap<Element, ISvgImage> = new WeakMap<
  Element,
  ISvgImage
>();

let svgTaints: boolean = false;

function fitScale(
  fit: string,
  box: IRect,
  width: number,
  height: number,
): number {
  const contain: number = Math.min(box.w / width, box.h / height);
  switch (fit) {
    case "cover":
      return Math.max(box.w / width, box.h / height);
    case "none":
      return 1;
    case "scale-down":
      return Math.min(1, contain);
    default:
      return contain;
  }
}

function drawFitted(
  ctx: CanvasRenderingContext2D,
  { source, width, height, box, radius, style }: IFittedPaint,
) {
  const fit: string = style.objectFit;
  const scale: number = fitScale(fit, box, width, height);
  const w: number = fit === "fill" ? box.w : width * scale;
  const h: number = fit === "fill" ? box.h : height * scale;
  const [x, y]: [number, number] = placeOf(
    style.objectPosition,
    box.w - w,
    box.h - h,
  );
  const clips: boolean =
    isRounded(radius) || w > box.w + 0.5 || h > box.h + 0.5;
  if (clips) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, radius);
    ctx.clip();
  }
  ctx.drawImage(source, box.x + x, box.y + y, w, h);
  if (clips) {
    ctx.restore();
  }
}

function svgImage(
  svg: SVGSVGElement,
  color: string,
  box: IRect,
): HTMLImageElement {
  const clone: Node = svg.cloneNode(true);
  const image: HTMLImageElement = new Image();
  if (!isSvg(clone)) {
    return image;
  }
  const clones: Array<Element> = [clone, ...clone.querySelectorAll("*")];
  for (const [index, original] of [
    svg,
    ...svg.querySelectorAll("*"),
  ].entries()) {
    const style: CSSStyleDeclaration = getComputedStyle(original);
    const target: Element = clones[index];
    target.removeAttribute("class");
    if (hasInlineStyle(target)) {
      target.style.fill = style.fill;
      target.style.stroke = style.stroke;
      target.style.animation = "none";
    }
  }
  clone.setAttribute("xmlns", SNAPSHOT_SVG_NAMESPACE);
  clone.setAttribute("width", String(box.w));
  clone.setAttribute("height", String(box.h));
  clone.style.color = color;
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  return image;
}

function drawSvg(
  ctx: CanvasRenderingContext2D,
  { svg, color, box, onStale, cacheKey }: ISvgPaint,
) {
  if (svgTaints) {
    return;
  }
  const key = `${color}|${cacheKey}|${Math.round(box.w)}x${Math.round(box.h)}`;
  let entry: ISvgImage | undefined = svgImages.get(svg);
  if (entry?.key !== key) {
    entry = { key, image: svgImage(svg, color, box) };
    svgImages.set(svg, entry);
  }
  if (!isLoaded(entry.image, onStale)) {
    return;
  }
  if (isClean(entry.image)) {
    ctx.drawImage(entry.image, box.x, box.y, box.w, box.h);
  } else {
    svgTaints = true;
  }
}

function drawnImage(
  element: HTMLImageElement,
  onStale: VoidFunction | undefined,
): HTMLImageElement | null {
  const src: string = element.currentSrc || element.src;
  if (!src) {
    return null;
  }
  const own: boolean =
    element.complete && element.naturalWidth > 0 && isClean(element, src);
  const image: HTMLImageElement = own ? element : imageCopy(src);
  return isLoaded(image, onStale) && isClean(image, src) ? image : null;
}

export { drawFitted, drawnImage, drawSvg };
