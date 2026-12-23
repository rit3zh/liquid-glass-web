import { SNAPSHOT_COPY_LIMIT } from "../../constants/snapshot.const";
import type { IVerdict, TDrawable } from "../interface";

const verdicts: WeakMap<TDrawable, IVerdict> = new WeakMap<
  TDrawable,
  IVerdict
>();

const waiting: WeakMap<HTMLImageElement, Set<VoidFunction>> = new WeakMap<
  HTMLImageElement,
  Set<VoidFunction>
>();

const copies: Map<string, HTMLImageElement> = new Map<
  string,
  HTMLImageElement
>();

function canRead(source: TDrawable): boolean {
  try {
    const probe: HTMLCanvasElement = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const ctx: CanvasRenderingContext2D | null = probe.getContext("2d", {
      willReadFrequently: true,
    });
    ctx?.drawImage(source, 0, 0, 1, 1);
    ctx?.getImageData(0, 0, 1, 1);
    return ctx !== null;
  } catch {
    return false;
  }
}

function isClean(source: TDrawable, key: string = ""): boolean {
  const known: IVerdict | undefined = verdicts.get(source);
  if (known?.key === key) {
    return known.ok;
  }
  const ok: boolean = canRead(source);
  verdicts.set(source, { key, ok });
  return ok;
}

function isLoaded(
  image: HTMLImageElement,
  onStale: VoidFunction | undefined,
): boolean {
  if (image.complete) {
    return image.naturalWidth > 0;
  }
  if (!onStale) {
    return false;
  }
  const known: Set<VoidFunction> | undefined = waiting.get(image);
  if (known) {
    known.add(onStale);
    return false;
  }
  const pending: Set<VoidFunction> = new Set<VoidFunction>([onStale]);
  waiting.set(image, pending);
  image.addEventListener(
    "load",
    () => {
      waiting.delete(image);
      for (const notify of pending) {
        notify();
      }
    },
    { once: true },
  );
  return false;
}

function isSameOrigin(src: string): boolean {
  try {
    const url: URL = new URL(src, window.location.href);
    return (
      url.protocol === "data:" ||
      url.protocol === "blob:" ||
      url.origin === window.location.origin
    );
  } catch {
    return false;
  }
}

function imageCopy(src: string): HTMLImageElement {
  const known: HTMLImageElement | undefined = copies.get(src);
  if (known) {
    return known;
  }
  if (copies.size > SNAPSHOT_COPY_LIMIT) {
    copies.clear();
  }
  const image: HTMLImageElement = new Image();
  if (!isSameOrigin(src)) {
    image.crossOrigin = "anonymous";
  }
  image.decoding = "async";
  image.src = src;
  copies.set(src, image);
  return image;
}

export { imageCopy, isClean, isLoaded };
