import {
  MENU_OVERLAY_DEFAULT_INTERVAL,
  MENU_OVERLAY_MAX_DENSITY,
  MENU_OVERLAY_MAX_SKIPPED_FRAMES,
  MENU_OVERLAY_REST_CAPTURE_MARGIN,
  MENU_OVERLAY_STARTUP_FRAMES,
} from "../constants/menu-overlay.const";
import { isFocusable } from "../utils/dom.util";
import { reducedMotionQuery } from "../utils/media-query.util";
import type { Backdrop } from "../backdrop/backdrop";
import { RectF } from "../primitives/rect";
import { GlassEngine } from "../engine/engine";
import type {
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
} from "../engine/interface";
import { capturePointer } from "../utils/pointer.util";
import type { MenuAnchor } from "./anchor";
import type {
  IMenuAnchorOptions,
  IMenuOrigin,
  IMenuRowItem,
  IMenuSessionHost,
} from "./interface";
import type { MenuRow } from "./menu-row";
import { MenuRenderer } from "./renderer";
import { MenuSession } from "./session";
import { SurfaceState } from "./surface-state";

class MenuOverlay implements IGlassLayer, IMenuSessionHost {
  private static instance: MenuOverlay | undefined;

  static get(): MenuOverlay {
    MenuOverlay.instance ??= new MenuOverlay();
    return MenuOverlay.instance;
  }

  private readonly anchors: Set<MenuAnchor> = new Set<MenuAnchor>();
  session: MenuSession | null = null;
  density: number = 1;
  private readonly engine: GlassEngine | null;
  private removeLayer: (() => void) | null = null;
  private renderer: MenuRenderer | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private readonly restState: SurfaceState = new SurfaceState();
  private readonly rest: RectF = new RectF();
  private last: number = 0;
  private startupFrames: number = 0;
  private fallbackFrame: number = 0;

  private readonly root: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly catcher: HTMLDivElement;
  private readonly menu: HTMLDivElement;
  private canvasRect: RectF = new RectF();
  private returnFocus: HTMLElement | null = null;
  private touchPointer: number | null = null;

  private constructor() {
    this.engine = GlassEngine.get();
    this.root = document.createElement("div");
    this.root.dataset.glassIgnore = "";
    this.root.dataset.glassMenuOverlay = "";
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    Object.assign(this.canvas.style, {
      position: "fixed",
      left: "0",
      top: "0",
      zIndex: "2147483647",
      pointerEvents: "none",
      display: "none",
    });
    this.ctx = this.canvas.getContext("2d");
    this.catcher = document.createElement("div");
    Object.assign(this.catcher.style, {
      position: "fixed",
      inset: "0",
      zIndex: "2147483646",
      touchAction: "none",
      display: "none",
      cursor: "default",
      webkitTapHighlightColor: "transparent",
    });
    this.menu = document.createElement("div");
    this.menu.setAttribute("role", "menu");
    this.menu.tabIndex = -1;
    Object.assign(this.menu.style, {
      position: "fixed",
      width: "1px",
      height: "1px",
      overflow: "hidden",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
      outline: "none",
    });
    this.root.append(this.catcher, this.canvas, this.menu);
    this.listen();
  }

  get active(): boolean {
    return this.session?.expanded === true;
  }

  register(anchor: MenuAnchor): () => void {
    if (this.anchors.size === 0) {
      document.body.append(this.root);
      if (this.engine) {
        this.removeLayer = this.engine.addLayer(this);
      }
    }
    this.anchors.add(anchor);
    const detach = this.attach(anchor);
    this.wake();
    return () => {
      detach();
      if (this.session?.anchor === anchor) {
        this.finishSession(false);
      }
      anchor.unfollow();
      if (this.gl) {
        anchor.blurTarget.release(this.gl);
      }
      this.anchors.delete(anchor);
      if (this.anchors.size === 0) {
        this.removeLayer?.();
        this.removeLayer = null;
        this.root.remove();
      }
    };
  }

  private attach(anchor: MenuAnchor): () => void {
    const el: HTMLElement = anchor.element;
    const local = (e: PointerEvent): [number, number] => {
      const r: RectF = anchor.restRect(1, this.rest);
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const stop: AbortController = new AbortController();
    const { signal }: AbortController = stop;
    el.addEventListener(
      "pointerdown",
      (e: PointerEvent) => {
        const [x, y]: [number, number] = local(e);
        anchor.pressed(x, y);
        const d: number = this.currentDensity();
        anchor.snapshot(d);
        if (e.pointerType === "mouse") {
          anchor.jelly.hover(x * d, y * d);
          anchor.jelly.pressIn();
          this.wake();
          return;
        }
        anchor.jelly.down(x * d, y * d);
        const id: number = e.pointerId;
        const done: AbortController = new AbortController();
        window.addEventListener(
          "pointermove",
          (m: PointerEvent) => {
            if (m.pointerId === id) {
              const [mx, my]: [number, number] = local(m);
              anchor.jelly.move(mx * d, my * d);
              this.wake();
            }
          },
          { signal: done.signal, passive: true },
        );
        const end = (u: PointerEvent) => {
          if (u.pointerId === id) {
            anchor.jelly.release();
            done.abort();
            this.wake();
          }
        };
        window.addEventListener("pointerup", end, { signal: done.signal });
        window.addEventListener("pointercancel", end, { signal: done.signal });
        signal.addEventListener("abort", () => done.abort());
        this.wake();
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          const [x, y]: [number, number] = local(e);
          const d: number = this.currentDensity();
          anchor.jelly.hover(x * d, y * d);
          this.wake();
        }
      },
      { signal, passive: true },
    );
    el.addEventListener(
      "pointerup",
      (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          anchor.jelly.pressOut();
          this.wake();
        }
      },
      { signal },
    );
    el.addEventListener(
      "pointerleave",
      (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          anchor.jelly.leave();
          this.wake();
        }
      },
      { signal },
    );
    return () => stop.abort();
  }

  private listen() {
    const c: HTMLDivElement = this.catcher;
    const point = (e: PointerEvent | WheelEvent): [number, number] => {
      const d: number = this.density;
      return [e.clientX * d, e.clientY * d];
    };
    c.addEventListener("pointerdown", (e: PointerEvent) => {
      const s: MenuSession | null = this.session;
      if (!s?.expanded) {
        return;
      }
      e.preventDefault();
      const [x, y]: [number, number] = point(e);
      if (e.pointerType === "mouse") {
        if (e.button === 0) {
          s.mouseDown(x, y);
        }
      } else {
        this.touchPointer = e.pointerId;
        capturePointer(c, e.pointerId);
        s.touchDown(x, y);
      }
      this.wake();
    });
    c.addEventListener("pointermove", (e: PointerEvent) => {
      const s: MenuSession | null = this.session;
      if (!s?.expanded) {
        return;
      }
      const [x, y]: [number, number] = point(e);
      if (e.pointerType === "mouse") {
        s.hover(x, y);
      } else if (e.pointerId === this.touchPointer) {
        s.touchMove(x, y);
      }
      this.wake();
    });
    c.addEventListener("pointerup", (e: PointerEvent) => {
      const s: MenuSession | null = this.session;
      if (!s?.expanded) {
        return;
      }
      const [x, y]: [number, number] = point(e);
      if (e.pointerType === "mouse") {
        if (e.button === 0) {
          s.mouseUp(x, y);
        }
      } else if (e.pointerId === this.touchPointer) {
        this.touchPointer = null;
        s.touchUp(x, y);
      }
      this.wake();
    });
    c.addEventListener("pointercancel", (e: PointerEvent) => {
      if (e.pointerId === this.touchPointer) {
        this.touchPointer = null;
        this.session?.touchCancel();
        this.wake();
      }
    });
    c.addEventListener("pointerleave", (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        this.session?.hoverEnd();
        this.wake();
      }
    });
    c.addEventListener(
      "wheel",
      (e: WheelEvent) => {
        e.preventDefault();
        this.session?.wheel(e.deltaY * this.density);
        this.wake();
      },
      { passive: false },
    );
    c.addEventListener("contextmenu", (e: PointerEvent) => e.preventDefault());

    this.menu.addEventListener("keydown", (e: KeyboardEvent) => {
      const s: MenuSession | null = this.session;
      if (!s?.expanded) {
        return;
      }
      switch (e.key) {
        case "ArrowDown":
          s.step(1);
          break;
        case "ArrowUp":
          s.step(-1);
          break;
        case "Home":
          s.activeRow = null;
          s.step(1);
          break;
        case "End":
          s.activeRow = null;
          s.step(-1);
          break;
        case "Enter":
        case " ":
          s.activate();
          break;
        case "Escape":
        case "Tab":
          this.requestClose();
          break;
        default:
          return;
      }
      e.preventDefault();
      this.wake();
    });
    window.addEventListener("resize", () => {
      if (this.session) {
        this.finishSession(true);
      }
    });
  }

  open(anchor: MenuAnchor, from?: IMenuOrigin) {
    if (
      anchor.options.items.length === 0 ||
      anchor.width === 0 ||
      anchor.height === 0
    ) {
      return;
    }
    if (this.session && this.session.anchor !== anchor) {
      this.finishSession(true);
    }
    if (this.session?.expanded) {
      return;
    }
    const density: number = this.currentDensity();
    this.density = density;
    const current: MenuSession | null = this.session;
    if (current) {
      current.reopen();
    } else {
      const bounds: RectF = anchor.restRect(density, new RectF());
      const pressed: RectF | null = anchor.followsPress
        ? anchor.pressedRect(density, bounds)
        : null;
      const through: RectF | null =
        pressed ??
        (from
          ? new RectF(
              from.x * density,
              from.y * density,
              (from.x + from.width) * density,
              (from.y + from.height) * density,
            )
          : null);
      this.session = new MenuSession(
        this,
        anchor,
        density,
        through,
        window.innerWidth * density,
        window.innerHeight * density,
      );
      anchor.hide();
    }
    this.startupFrames = MENU_OVERLAY_STARTUP_FRAMES;
    this.last = 0;
    this.takeInput();
    anchor.options.onOpenChange(true);
    this.wake();
  }

  refresh(anchor: MenuAnchor) {
    if (this.session?.anchor === anchor) {
      this.session.refreshItems();
      this.describe();
    }
  }

  requestClose() {
    const s: MenuSession | null = this.session;
    if (!s?.expanded) {
      return;
    }
    s.close();
    this.releaseInput();
    s.anchor.options.onOpenChange(false);
    this.wake();
  }

  close(anchor: MenuAnchor) {
    if (this.session?.anchor === anchor) {
      this.requestClose();
    }
  }

  private takeInput() {
    this.catcher.style.display = "block";
    const focused: Element | null = document.activeElement;
    this.returnFocus =
      isFocusable(focused) && focused !== document.body ? focused : null;
    this.describe();
    this.menu.focus({ preventScroll: true });
  }

  private releaseInput() {
    this.catcher.style.display = "none";
    this.touchPointer = null;
    const focusInside: boolean = this.root.contains(document.activeElement);
    this.menu.replaceChildren();
    this.menu.removeAttribute("aria-activedescendant");
    if (focusInside) {
      this.returnFocus?.focus({ preventScroll: true });
    }
    this.returnFocus = null;
  }

  private describe() {
    const s: MenuSession | null = this.session;
    if (!s) {
      return;
    }
    const nodes: Array<HTMLDivElement> = s.rows.map(
      (row: MenuRow): HTMLDivElement => {
        const node: HTMLDivElement = document.createElement("div");
        const entry: IMenuRowItem = row.item;
        if (entry.separator) {
          node.setAttribute("role", "separator");
          return node;
        }
        node.textContent = entry.subtitle
          ? `${entry.title}, ${entry.subtitle}`
          : entry.title;
        if (entry.heading) {
          node.setAttribute("role", "presentation");
          return node;
        }
        node.id = `glass-menu-row-${row.index}`;
        node.setAttribute(
          "role",
          entry.checked === undefined ? "menuitem" : "menuitemcheckbox",
        );
        if (entry.checked !== undefined) {
          node.setAttribute("aria-checked", String(entry.checked));
        }
        if (entry.disabled) {
          node.setAttribute("aria-disabled", "true");
        }
        node.addEventListener("click", () => {
          s.select(row.index);
          this.wake();
        });
        return node;
      },
    );
    this.menu.replaceChildren(...nodes);
  }

  private finishSession(notify: boolean) {
    const s: MenuSession | null = this.session;
    if (!s) {
      return;
    }
    s.release(this.gl);
    this.session = null;
    if (s.expanded) {
      this.releaseInput();
      if (notify) {
        s.anchor.options.onOpenChange(false);
      }
    }
    s.anchor.show();
    this.canvas.style.display = "none";
    this.wake();
  }

  anchorRect(anchor: MenuAnchor, out: RectF) {
    anchor.restRect(this.density, out);
  }

  invalidate() {
    this.wake();
  }

  haptic() {
    navigator.vibrate?.(4);
  }

  onHighlight(row: MenuRow | null) {
    if (row) {
      this.menu.setAttribute(
        "aria-activedescendant",
        `glass-menu-row-${row.index}`,
      );
    } else {
      this.menu.removeAttribute("aria-activedescendant");
    }
  }

  wake() {
    if (this.engine) {
      this.engine.wake();
    } else if (!this.fallbackFrame) {
      this.fallbackFrame = requestAnimationFrame(() => {
        this.fallbackFrame = 0;
        if (this.advance()) {
          this.wake();
        }
        if (this.session && this.ctx) {
          this.placeCanvas(this.session.surface);
          this.session.drawFallback(this.ctx);
        }
      });
    }
  }

  private currentDensity(): number {
    return Math.min(window.devicePixelRatio || 1, MENU_OVERLAY_MAX_DENSITY);
  }

  private advance(): boolean {
    const now: number = performance.now();
    const interval: number = MENU_OVERLAY_DEFAULT_INTERVAL;
    const elapsed: number =
      this.last === 0 ? interval / 2 : (now - this.last) / 1000;
    const limit: number =
      interval * (this.startupFrames > 0 ? 1 : MENU_OVERLAY_MAX_SKIPPED_FRAMES);
    this.startupFrames = Math.max(this.startupFrames - 1, 0);
    const seconds: number = reducedMotionQuery?.matches
      ? 10
      : Math.min(elapsed, limit);
    this.last = now;
    let running: boolean = false;
    for (const anchor of this.anchors) {
      anchor.jelly.advance(seconds * anchor.options.config.speed);
      if (!anchor.jelly.isSettled) {
        running = true;
      }
    }
    const s: MenuSession | null = this.session;
    if (s) {
      if (s.tick(seconds * s.anchor.options.config.speed)) {
        this.finishSession(false);
      } else {
        running ||= s.needsFrame;
      }
    }
    if (!running) {
      this.last = 0;
    }
    return running;
  }

  backdrops(): Iterable<Backdrop> {
    const list: Array<Backdrop> = [];
    for (const anchor of this.anchors) {
      const b: Backdrop | null = anchor.backdrop();
      if (b) {
        list.push(b);
      }
    }
    return list;
  }

  render(frame: IGlassLayerFrame): boolean {
    const density: number = this.currentDensity();
    if (!this.renderer || this.gl !== frame.gl || density !== this.density) {
      this.gl = frame.gl;
      this.density = density;
      this.renderer = new MenuRenderer(frame.gl, density);
      for (const anchor of this.anchors) {
        anchor.blurTarget.release(frame.gl);
        anchor.drawnKey = "";
      }
    }
    const running: boolean = this.advance();
    const renderer: MenuRenderer = this.renderer;
    for (const anchor of this.anchors) {
      if (anchor !== this.session?.anchor) {
        this.drawResting(anchor, frame, renderer);
      }
    }
    const s: MenuSession | null = this.session;
    if (s) {
      const b: Backdrop | null = s.anchor.backdrop();
      const source: IGlassLayerSource | null = b ? frame.source(b) : null;
      const r: RectF = s.surface;
      if (source && this.ctx && !r.isEmpty) {
        this.placeCanvas(r);
        frame.target(r.width, r.height);
        renderer.begin({
          x: r.left,
          y: r.top,
          width: r.width,
          height: r.height,
        });
        s.draw(renderer, frame.gl, source);
        renderer.end();
        frame.present(this.ctx, r.width, r.height);
      }
    }
    return running;
  }

  private placeCanvas(r: RectF) {
    const c: HTMLCanvasElement = this.canvas;
    if (!this.canvasRect.equals(r) || c.style.display === "none") {
      this.canvasRect.copy(r);
      const d: number = this.density;
      c.width = Math.max(1, r.width);
      c.height = Math.max(1, r.height);
      Object.assign(c.style, {
        display: "block",
        left: `${r.left / d}px`,
        top: `${r.top / d}px`,
        width: `${r.width / d}px`,
        height: `${r.height / d}px`,
      });
    }
  }

  private drawResting(
    anchor: MenuAnchor,
    frame: IGlassLayerFrame,
    renderer: MenuRenderer,
  ) {
    const { density } = this;
    const options: IMenuAnchorOptions = anchor.options;
    if (!options.glass || !anchor.ctx) {
      return;
    }
    const b: Backdrop | null = anchor.backdrop();
    const source: IGlassLayerSource | null = b ? frame.source(b) : null;
    if (!source) {
      return;
    }
    const r: DOMRect = anchor.canvas.getBoundingClientRect();
    if (
      r.width < 1 ||
      r.bottom < 0 ||
      r.right < 0 ||
      r.top > window.innerHeight ||
      r.left > window.innerWidth
    ) {
      return;
    }
    const settled: boolean = anchor.jelly.isSettled;
    const dark: boolean = anchor.dark;
    const key = `${r.left},${r.top},${r.width},${r.height},${source.version},${source.box.x},${source.box.y},${anchor.version},${dark},${density}`;
    if (settled && key === anchor.drawnKey) {
      return;
    }
    anchor.drawnKey = settled ? key : "";
    const width: number = Math.max(1, Math.round(r.width * density));
    const height: number = Math.max(1, Math.round(r.height * density));
    if (anchor.canvas.width !== width || anchor.canvas.height !== height) {
      anchor.canvas.width = width;
      anchor.canvas.height = height;
    }
    const state: SurfaceState = this.restState;
    const rest: RectF = anchor.restRect(density, this.rest);
    state.incoming.copy(rest);
    state.captureBounds
      .copy(rest)
      .inset(
        -MENU_OVERLAY_REST_CAPTURE_MARGIN * density,
        -MENU_OVERLAY_REST_CAPTURE_MARGIN * density,
      );
    state.lockedFieldStep = 0;
    anchor.jelly.deformControl(
      state.incoming,
      density,
      options.triggerConfig.jelly,
    );
    const radius: number = anchor.cornerRadiusPx(state.incoming, density);
    state.radiusX = radius;
    state.radiusY = radius;
    state.hasSource = false;
    state.smoothing = 0;
    state.lensHeight = 0;
    state.lensAmount = 0;
    state.materialProgress = 0;
    state.surfaceOpacity = 1;
    state.dark = dark;
    state.config = options.config;
    state.trigger = options.triggerConfig;
    anchor.applyLight(state, rest, 1, density);
    renderer.prepare(state);
    frame.target(width, height);
    renderer.begin({ x: r.left * density, y: r.top * density, width, height });
    renderer.drawRegular(state, source, anchor.blurTarget);
    renderer.end();
    frame.present(anchor.ctx, width, height);
    anchor.follow(rest, state.incoming);
    if (anchor.element.dataset.glassMode !== "gl") {
      anchor.element.dataset.glassMode = "gl";
    }
  }

  reset() {
    this.renderer = null;
    for (const anchor of this.anchors) {
      anchor.blurTarget.forget();
      anchor.drawnKey = "";
    }
    this.session?.release(null);
    this.session?.blurTarget.forget();
  }
}

export { MenuOverlay };
