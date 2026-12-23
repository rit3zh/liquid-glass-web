import { isCanvas, isImage, isVideo } from "../../utils/dom.util";
import type { IRect } from "../../interface";
import type { TMedia } from "../interface";

function isMedia(el: Element | null): el is TMedia {
  return el !== null && (isImage(el) || isVideo(el) || isCanvas(el));
}

function naturalSize<T extends TMedia>(el: T): [number, number] {
  if (isImage(el)) {
    return [el.naturalWidth, el.naturalHeight];
  }
  if (isVideo(el)) {
    return [el.videoWidth, el.videoHeight];
  }
  return [el.width, el.height];
}

function isReady(el: TMedia) {
  const [w, h] = naturalSize<TMedia>(el);
  if (w === 0 || h === 0) {
    return false;
  }
  if (isImage(el)) {
    return el.complete;
  }
  if (isVideo(el)) {
    return el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
  }
  return true;
}

function offsetAlong(token: string | undefined, free: number): number {
  if (!token) {
    return free / 2;
  }
  if (token === "left" || token === "top") {
    return 0;
  }
  if (token === "right" || token === "bottom") {
    return free;
  }
  if (token === "center") {
    return free / 2;
  }
  const n: number = Number.parseFloat(token) || 0;
  return token.endsWith("%") ? (free * n) / 100 : n;
}

function contentBox(
  el: TMedia,
  rect: DOMRect,
  style: CSSStyleDeclaration,
): IRect {
  const [nw, nh]: [number, number] = naturalSize<TMedia>(el);
  let w: number = rect.width;
  let h: number = rect.height;
  const cover: number = Math.max(rect.width / nw, rect.height / nh);
  const contain: number = Math.min(rect.width / nw, rect.height / nh);
  switch (style.objectFit) {
    case "cover":
      w = nw * cover;
      h = nh * cover;
      break;
    case "contain":
      w = nw * contain;
      h = nh * contain;
      break;
    case "none":
      w = nw;
      h = nh;
      break;
    case "scale-down":
      w = nw * Math.min(1, contain);
      h = nh * Math.min(1, contain);
      break;
  }
  const [px, py]: Array<string> = style.objectPosition.split(" ");
  return {
    x: rect.left + offsetAlong(px, rect.width - w),
    y: rect.top + offsetAlong(py, rect.height - h),
    w,
    h,
  };
}

export { contentBox, isMedia, isReady, naturalSize };
