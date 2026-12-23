import {
  BACKDROP_IGNORE_SELECTOR,
  BACKDROP_MEDIA_SELECTOR,
} from "../constants/backdrop.const";
import { isCanvas, isVideo } from "../utils/dom.util";
import type { IRect } from "../interface";
import { Backdrop } from "./backdrop";
import type {
  IBackdropImage,
  IMediaBackdropOptions,
  TMedia,
} from "./interface";
import {
  contentBox,
  isMedia,
  isReady,
  naturalSize,
} from "./utils/media-backdrop.util";

class MediaBackdrop extends Backdrop {
  private media: TMedia | null = null;
  private readonly liveCanvas: boolean;
  private style: CSSStyleDeclaration | null = null;
  private frameRequested: boolean = false;
  private readonly observer: MutationObserver;

  constructor(
    root: HTMLElement,
    wake: () => void,
    options: IMediaBackdropOptions = {},
  ) {
    super(root, wake);
    this.liveCanvas = options.live ?? false;
    this.observer = new MutationObserver(() => this.resolve());
    this.observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset", "data-glass-source"],
    });
    this.resolve();
  }

  private resolve() {
    const marked: Element | null = this.root.querySelector(
      "[data-glass-source]",
    );
    let found: TMedia | null = isMedia(this.root)
      ? this.root
      : isMedia(marked)
        ? marked
        : null;
    if (!found) {
      for (const el of this.root.querySelectorAll(BACKDROP_MEDIA_SELECTOR)) {
        if (isMedia(el) && !el.closest(BACKDROP_IGNORE_SELECTOR)) {
          found = el;
          break;
        }
      }
    }
    if (found !== this.media) {
      this.media = found;
      this.style = found ? getComputedStyle(found) : null;
      this.failed = false;
      if (found) {
        const signal: AbortSignal = this.stop.signal;
        for (const type of ["load", "loadeddata", "seeked", "play"]) {
          found.addEventListener(type, () => this.dirty(), { signal });
        }
      }
    }
    this.dirty();
  }

  get live(): boolean {
    const m: TMedia | null = this.media;
    if (m && isVideo(m)) {
      return !m.paused && !m.ended;
    }
    return m !== null && isCanvas(m) && this.liveCanvas;
  }

  poll() {
    const m: TMedia | null = this.media;
    if (m && isVideo(m) && !m.paused && !m.ended) {
      if ("requestVideoFrameCallback" in m) {
        if (!this.frameRequested) {
          this.frameRequested = true;
          m.requestVideoFrameCallback(() => {
            this.frameRequested = false;
            this.dirty();
          });
        }
      } else {
        this.version++;
      }
    } else if (m && isCanvas(m) && this.liveCanvas) {
      this.version++;
    }
  }

  image(): IBackdropImage | null {
    const m: TMedia | null = this.media;
    if (!m || !isReady(m)) {
      return null;
    }
    const [width, height]: [number, number] = naturalSize(m);
    return { source: m, width, height };
  }

  box(): IRect | null {
    const m: TMedia | null = this.media;
    if (!m || !this.style || !isReady(m)) {
      return null;
    }
    return contentBox(m, m.getBoundingClientRect(), this.style);
  }

  override destroy() {
    super.destroy();
    this.observer.disconnect();
  }
}

export { MediaBackdrop };
