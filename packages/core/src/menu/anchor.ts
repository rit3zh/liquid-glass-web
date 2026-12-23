import {
  MENU_ANCHOR_LIGHT_LIFT,
  MENU_ANCHOR_LIGHT_POOL,
  MENU_ANCHOR_LIGHT_RADIUS,
  MENU_ANCHOR_LIGHT_RIM_LIFT,
  MENU_ANCHOR_PRESS_MEMORY,
  MENU_ANCHOR_PRESS_RADIUS,
} from "../constants/menu-anchor.const";
import { MENU_JELLY_TOUCH_LIGHT_RADIUS } from "../constants/menu-jelly.const";
import { darkQuery } from "../utils/media-query.util";
import type { Backdrop } from "../backdrop/backdrop";
import { BlurTarget } from "../primitives/blur-target";
import { RectF } from "../primitives/rect";
import { DomPainter } from "../snapshot/dom-painter";
import { clamp, touchLight } from "../utils/math.util";
import type {
  IMenuAnchorOptions,
  IMenuRowItem,
  TMenuColorScheme,
} from "./interface";
import { Jelly } from "./jelly";
import type { SurfaceState } from "./surface-state";

class MenuAnchor {
  readonly jelly: Jelly = new Jelly();
  readonly blurTarget: BlurTarget = new BlurTarget();
  readonly ctx: CanvasRenderingContext2D | null;
  options: IMenuAnchorOptions;
  version: number = 0;
  drawnKey: string = "";
  private pressX: number = 0;
  private pressY: number = 0;
  private pressTime: number = -Infinity;
  private transformed: boolean = false;
  private hidden: string | null = null;

  constructor(
    readonly element: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    readonly backdrop: () => Backdrop | null,
    options: IMenuAnchorOptions,
  ) {
    this.options = options;
    this.ctx = canvas.getContext("2d");
  }

  setOptions(options: IMenuAnchorOptions) {
    this.options = options;
    this.version++;
  }

  get dark(): boolean {
    const scheme: TMenuColorScheme = this.options.colorScheme;
    return scheme === "auto" ? (darkQuery?.matches ?? true) : scheme === "dark";
  }

  get followsPress(): boolean {
    return this.options.triggerConfig.morphOrigin === "press";
  }

  get rightToLeft(): boolean {
    return getComputedStyle(this.element).direction === "rtl";
  }

  get width(): number {
    return this.element.offsetWidth;
  }

  get height(): number {
    return this.element.offsetHeight;
  }

  restRect(density: number, out: RectF): RectF {
    const r: DOMRect = this.canvas.getBoundingClientRect();
    const k: number =
      this.canvas.offsetWidth > 0 ? r.width / this.canvas.offsetWidth : 1;
    const cx: number = (r.left + r.right) / 2;
    const cy: number = (r.top + r.bottom) / 2;
    const w: number = this.width * k;
    const h: number = this.height * k;
    return out.set(
      (cx - w / 2) * density,
      (cy - h / 2) * density,
      (cx + w / 2) * density,
      (cy + h / 2) * density,
    );
  }

  cornerRadiusPx(bounds: RectF, density: number): number {
    const capsule: number = Math.min(bounds.width, bounds.height) / 2;
    const radius: number | undefined = this.options.cornerRadius;
    return Math.min(radius === undefined ? capsule : radius * density, capsule);
  }

  applyLight(
    state: SurfaceState,
    origin: RectF,
    opacity: number,
    density: number,
  ) {
    const glow: number =
      this.jelly.glowValue * opacity * this.options.triggerConfig.shine;
    state.pressX = origin.left + this.jelly.lightPositionX;
    state.pressY = origin.top + this.jelly.lightPositionY;
    const { touched }: Jelly = this.jelly;
    const hover: number = touched ? 0 : glow;
    state.pressRadius =
      (touched ? MENU_JELLY_TOUCH_LIGHT_RADIUS : MENU_ANCHOR_LIGHT_RADIUS) *
      density;
    state.poolGain = MENU_ANCHOR_LIGHT_POOL * hover;
    state.pressLift = MENU_ANCHOR_LIGHT_LIFT * hover;
    state.rimLift = MENU_ANCHOR_LIGHT_RIM_LIFT * hover;
    state.touch = touched ? touchLight(this.width, this.height) * glow : 0;
  }

  pressed(x: number, y: number) {
    this.pressX = x;
    this.pressY = y;
    this.pressTime = performance.now();
  }

  pressedRect(density: number, bounds: RectF): RectF | null {
    if (performance.now() - this.pressTime > MENU_ANCHOR_PRESS_MEMORY) {
      return null;
    }
    const half: number = Math.min(
      bounds.height / 2,
      MENU_ANCHOR_PRESS_RADIUS * density,
    );
    const cx: number = clamp(
      bounds.left + this.pressX * density,
      bounds.left + half,
      bounds.right - half,
    );
    const cy: number = clamp(
      bounds.top + this.pressY * density,
      bounds.top + half,
      bounds.bottom - half,
    );
    return new RectF(cx - half, cy - half, cx + half, cy + half);
  }

  follow(rest: RectF, shown: RectF) {
    const sx: number = shown.width / Math.max(rest.width, 0.0001);
    const sy: number = shown.height / Math.max(rest.height, 0.0001);
    const k: number = rest.width / Math.max(this.width, 0.0001);
    const tx: number = (shown.centerX - rest.centerX) / k;
    const ty: number = (shown.centerY - rest.centerY) / k;
    const still: boolean =
      Math.abs(sx - 1) < 0.0005 &&
      Math.abs(sy - 1) < 0.0005 &&
      Math.abs(tx) < 0.01 &&
      Math.abs(ty) < 0.01;
    if (still) {
      this.unfollow();
      return;
    }
    const el: CSSStyleDeclaration = this.element.style;
    el.translate = `${tx}px ${ty}px`;
    el.scale = `${sx} ${sy}`;
    const cv: CSSStyleDeclaration = this.canvas.style;
    cv.translate = `${-tx / sx}px ${-ty / sy}px`;
    cv.scale = `${1 / sx} ${1 / sy}`;
    this.transformed = true;
  }

  unfollow() {
    if (!this.transformed) {
      return;
    }
    this.transformed = false;
    for (const style of [this.element.style, this.canvas.style]) {
      style.translate = "";
      style.scale = "";
    }
  }

  watch(changed: () => void): () => void {
    const own = (r: MutationRecord): boolean =>
      r.target === this.canvas ||
      (r.target === this.element &&
        (r.attributeName === "style" || r.attributeName === "aria-expanded"));
    const observer: MutationObserver = new MutationObserver(
      (records: Array<MutationRecord>) => {
        if (!records.every(own)) {
          changed();
        }
      },
    );
    observer.observe(this.element, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }

  snapshot(density: number, onStale?: () => void): HTMLCanvasElement {
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    const { style }: HTMLElement = this.element;
    const { translate, scale, opacity, transition }: CSSStyleDeclaration =
      style;
    style.transition = "none";
    style.translate = "";
    style.scale = "";
    if (this.hidden !== null) {
      style.opacity = this.hidden;
    }
    const rect: DOMRect = this.element.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(this.width * density));
    canvas.height = Math.max(1, Math.round(this.height * density));
    canvas.dataset.glassIgnore = "";
    canvas.style.cssText =
      "position:fixed;visibility:hidden;pointer-events:none";
    canvas.style.setProperty(
      "-webkit-font-smoothing",
      getComputedStyle(this.element).getPropertyValue("-webkit-font-smoothing"),
    );
    document.body.append(canvas);
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(
        canvas.width / Math.max(rect.width, 1),
        canvas.height / Math.max(rect.height, 1),
      );
      DomPainter.paint(ctx, this.element, {
        origin: rect,
        skip: (el: Element): boolean =>
          el === this.canvas || el.hasAttribute("data-glass-menu-icons"),
        ...(onStale ? { onStale } : null),
      });
    }
    canvas.remove();
    style.translate = translate;
    style.scale = scale;
    style.opacity = opacity;
    void getComputedStyle(this.element).opacity;
    style.transition = transition;
    return canvas;
  }

  hide() {
    if (this.hidden !== null) {
      return;
    }
    this.hidden = this.element.style.opacity;
    this.element.style.opacity = "0";
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawnKey = "";
  }

  show() {
    if (this.hidden === null) {
      return;
    }
    this.element.style.opacity = this.hidden;
    this.hidden = null;
    this.drawnKey = "";
  }

  notifySelect(item: IMenuRowItem, index: number) {
    this.options.onSelect({ id: item.id, index, title: item.title });
  }
}

export { MenuAnchor };
