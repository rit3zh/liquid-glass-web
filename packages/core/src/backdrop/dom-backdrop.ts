import {
  BACKDROP_IGNORE_SELECTOR,
  BACKDROP_PINNED_MARGIN,
} from "../constants/backdrop.const";
import { isElement } from "../utils/dom.util";
import type { IRect } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import type { ICorner, IFoundLayers } from "../snapshot/interface";
import { Backdrop } from "./backdrop";
import type { IBackdropImage, ISeenBox } from "./interface";
import { groundOf, isAnimating, isLeftOut } from "./utils/dom-backdrop.util";

class DomBackdrop extends Backdrop {
  private readonly canvas: HTMLCanvasElement = document.createElement("canvas");
  private readonly ctx: CanvasRenderingContext2D | null =
    this.canvas.getContext("2d");
  private stale: boolean = true;
  private animating: boolean = false;
  private region: IRect | null = null;
  private pinned: boolean = false;
  private paintedAt: ICorner = { left: 0, top: 0 };
  private rootRect: DOMRect | null = null;
  private readonly maxSize: number;
  private readonly resize: ResizeObserver;
  private readonly mutations: MutationObserver;
  private readonly theme: MutationObserver;
  lastPaint: number = 0;

  constructor(root: HTMLElement, wake: () => void, maxTextureSize: number) {
    super(root, wake);
    this.maxSize = Math.min(maxTextureSize, 8192);
    const mark = () => this.markStale();
    this.resize = new ResizeObserver(mark);
    this.resize.observe(root);
    this.mutations = new MutationObserver((records: Array<MutationRecord>) => {
      for (const r of records) {
        const el: Element | null = isElement(r.target)
          ? r.target
          : r.target.parentElement;
        if (el && !isLeftOut(el, root)) {
          this.markStale();
          return;
        }
      }
    });
    this.mutations.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
    this.theme = new MutationObserver(mark);
    this.theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    const { signal }: AbortController = this.stop;
    document.fonts?.addEventListener("loadingdone", mark, { signal });
    void document.fonts?.ready.then(mark);
    root.addEventListener("load", mark, { capture: true, signal });
    document.addEventListener(
      "scroll",
      (e: Event) => {
        if (
          isElement(e.target) &&
          root.contains(e.target) &&
          !isLeftOut(e.target, root)
        ) {
          mark();
        }
      },
      { capture: true, passive: true, signal },
    );
  }

  private markStale() {
    this.stale = true;
    this.wake();
  }

  get live(): boolean {
    return false;
  }

  poll() {
    const rect: DOMRect = this.root.getBoundingClientRect();
    this.rootRect = rect;
    if (rect.width < 1 || rect.height < 1) {
      return;
    }
    const vw: number = window.innerWidth;
    const vh: number = window.innerHeight;
    const seen: ISeenBox = {
      x: Math.max(0, -rect.left),
      y: Math.max(0, -rect.top),
      r: Math.min(rect.width, vw - rect.left),
      b: Math.min(rect.height, vh - rect.top),
    };
    if (seen.r <= seen.x || seen.b <= seen.y) {
      return;
    }
    const animating: boolean = isAnimating(this.root);
    if (animating || this.animating) {
      this.markStale();
    }
    this.animating = animating;
    const r: IRect | null = this.region;
    const covered: boolean | null =
      r &&
      seen.x >= r.x &&
      seen.y >= r.y &&
      seen.r <= r.x + r.w &&
      seen.b <= r.y + r.h;
    const moved: boolean =
      this.pinned &&
      (rect.left !== this.paintedAt.left || rect.top !== this.paintedAt.top);
    if (!this.stale && covered && !moved) {
      return;
    }
    const padX: number = this.pinned ? BACKDROP_PINNED_MARGIN : vw * 0.5;
    const padY: number = this.pinned ? BACKDROP_PINNED_MARGIN : vh * 0.5;
    const x: number = Math.max(0, seen.x - padX);
    const y: number = Math.max(0, seen.y - padY);
    this.region = {
      x,
      y,
      w: Math.min(rect.width, seen.r + padX) - x,
      h: Math.min(rect.height, seen.b + padY) - y,
    };
    this.paint(rect);
  }

  private paint(rect: DOMRect) {
    const { ctx, region } = this;
    if (!ctx || !region) {
      return;
    }
    const t0: number = performance.now();
    const dpr: number = Math.min(window.devicePixelRatio || 1, 2);
    const scale: number = Math.min(
      dpr,
      this.maxSize / region.w,
      this.maxSize / region.h,
    );
    const w: number = Math.max(1, Math.ceil(region.w * scale));
    const h: number = Math.max(1, Math.ceil(region.h * scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = groundOf(this.root);
    ctx.fillRect(0, 0, w, h);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const left: number = rect.left + region.x;
    const top: number = rect.top + region.y;
    const found: IFoundLayers = { pinned: [], touched: false, loose: false };
    try {
      DomPainter.paint(ctx, this.root, {
        origin: { left, top },
        region: { left, top, right: left + region.w, bottom: top + region.h },
        pinnedIn: {
          left: 0,
          top: 0,
          right: window.innerWidth,
          bottom: window.innerHeight,
        },
        skip: (el: Element): boolean => el.matches(BACKDROP_IGNORE_SELECTOR),
        onStale: () => this.markStale(),
        found,
      });
    } finally {
      this.pinned = found.touched;
      this.paintedAt = { left: rect.left, top: rect.top };
      this.stale = false;
      this.lastPaint = performance.now() - t0;
      this.version++;
    }
  }

  image(): IBackdropImage | null {
    if (!this.region || this.version === 0) {
      return null;
    }
    return {
      source: this.canvas,
      width: this.canvas.width,
      height: this.canvas.height,
    };
  }

  box(): IRect | null {
    const { region, rootRect } = this;
    if (!region || !rootRect) {
      return null;
    }
    return {
      x: rootRect.left + region.x,
      y: rootRect.top + region.y,
      w: region.w,
      h: region.h,
    };
  }

  override destroy() {
    super.destroy();
    this.resize.disconnect();
    this.mutations.disconnect();
    this.theme.disconnect();
  }
}

export { DomBackdrop };
