import {
  TAB_BAR_DEFAULT_INTERVAL,
  TAB_BAR_GEOMETRY,
  TAB_BAR_HOVER_IN,
  TAB_BAR_HOVER_OUT,
  TAB_BAR_MARGIN,
  TAB_BAR_MAX_DENSITY,
  TAB_BAR_MAX_SKIPPED_FRAMES,
  TAB_BAR_SOURCE_SCALE,
  TAB_BAR_TAP_SLOP,
  TAB_BAR_TRACK_FILL,
  TAB_BAR_TRACK_FILL_ALPHA,
} from "../constants/tab-bar.const";
import { darkQuery, reducedMotionQuery } from "../utils/media-query.util";
import type { Backdrop } from "../backdrop/backdrop";
import { BlurTarget } from "../primitives/blur-target";
import { LayerTexture } from "../primitives/layer-texture";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import { GlassEngine } from "../engine/engine";
import type {
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
} from "../engine/interface";
import type { ISurface, TRgba } from "../interface";
import { SurfaceState } from "../menu/surface-state";
import {
  resolveMenuConfig,
  resolveTriggerConfig,
} from "../menu/utils/config.util";
import { DomPainter } from "../snapshot/dom-painter";
import { clamp } from "../utils/math.util";
import { capturePointer } from "../utils/pointer.util";
import type {
  ITabBarGeometry,
  ITabBarOptions,
  ITabDrag,
  ITabLens,
  ITabRenderers,
  TTabBarColorScheme,
} from "./interface";
import { TabLayout } from "./layout";
import { TabMotion } from "./motion";
import { easeOut } from "./utils/bar.util";
import { forgetRenderers, renderersFor } from "./utils/renderer.util";

class GlassTabBar implements IGlassLayer {
  private options: ITabBarOptions;
  private readonly engine: GlassEngine | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly layout: TabLayout = new TabLayout();
  private motion: TabMotion | null = null;
  private density: number = 1;
  private gl: WebGL2RenderingContext | null = null;
  private readonly blur: BlurTarget = new BlurTarget();
  private readonly layers: BlurTarget = new BlurTarget();
  private readonly rowNormal: LayerTexture = new LayerTexture();
  private readonly rowSelected: LayerTexture = new LayerTexture();
  private readonly rows: [HTMLCanvasElement, HTMLCanvasElement];
  private rowsVersion: number = 0;
  private rowsKey: string = "";
  private uploads: number = 0;
  private version: number = 0;
  private drawnKey: string = "";
  private readonly glass: SurfaceState = new SurfaceState();
  private readonly barRect: RectF = new RectF();
  private last: number = 0;
  private drag: ITabDrag | null = null;
  private hoverIndex: number = -1;
  private readonly hover: Spring = new Spring(0.002, 0.02);
  private detach: (() => void) | null = null;

  constructor(
    readonly element: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    readonly backdrop: () => Backdrop | null,
    options: ITabBarOptions,
  ) {
    this.options = options;
    this.engine = GlassEngine.get();
    this.ctx = canvas.getContext("2d");
    this.rows = [
      document.createElement("canvas"),
      document.createElement("canvas"),
    ];
    this.glass.config = resolveMenuConfig({ blur: options.blur });
    this.glass.trigger = resolveTriggerConfig({
      blur: options.blur,
      refraction: options.refraction,
      tintOpacity: 0,
    });
  }

  attach(): boolean {
    if (!this.engine) {
      return false;
    }
    const removeLayer = this.engine.addLayer(this);
    const stopInput = this.listen();
    this.detach = () => {
      removeLayer();
      stopInput();
    };
    this.wake();
    return true;
  }

  destroy() {
    this.detach?.();
    this.detach = null;
    if (this.gl) {
      this.blur.release(this.gl);
      this.layers.release(this.gl);
      for (const row of [this.rowNormal, this.rowSelected]) {
        if (row.texture) {
          this.gl.deleteTexture(row.texture);
        }
        row.forget();
      }
    }
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    delete this.element.dataset.glassMode;
  }

  setOptions(options: ITabBarOptions) {
    const previous: ITabBarOptions = this.options;
    this.options = options;
    this.version++;
    this.glass.config = resolveMenuConfig({ blur: options.blur });
    this.glass.trigger = resolveTriggerConfig({
      blur: options.blur,
      refraction: options.refraction,
      tintOpacity: 0,
    });
    if (options.selected !== previous.selected && !this.drag) {
      this.moveToSelected();
    }
    this.wake();
  }

  repaint() {
    this.rowsVersion++;
    this.wake();
  }

  pulse() {
    if (!this.motion || this.drag) {
      return;
    }
    this.motion.press();
    this.motion.release();
    this.wake();
  }

  get dark(): boolean {
    const scheme: TTabBarColorScheme = this.options.colorScheme;
    return scheme === "auto" ? (darkQuery?.matches ?? true) : scheme === "dark";
  }

  private moveToSelected() {
    const m: TabMotion | null = this.motion;
    const { layout, density } = this;
    if (!m || layout.count === 0) {
      return;
    }
    const index: number = clamp(this.options.selected, 0, layout.count - 1);
    m.moveTo(layout.center(index) * density, layout.tab * density);
  }

  private listen(): () => void {
    const el: HTMLElement = this.element;
    const stop: AbortController = new AbortController();
    const { signal }: AbortController = stop;
    const localX = (e: PointerEvent): number =>
      e.clientX - el.getBoundingClientRect().left;
    el.addEventListener(
      "pointerdown",
      (e: PointerEvent) => {
        const m: TabMotion | null = this.motion;
        const { layout, density } = this;
        if (
          !m ||
          layout.count === 0 ||
          (e.pointerType === "mouse" && e.button !== 0)
        ) {
          return;
        }
        const x: number = localX(e);
        const index: number = layout.indexAt(x);
        const center: number = layout.center(index);
        this.drag = {
          id: e.pointerId,
          startX: e.clientX,
          anchor: clamp((x - center) / layout.tab, -0.5, 0.5),
          pressed: index,
          moved: false,
        };
        capturePointer(el, e.pointerId);
        m.moveTo(center * density, layout.tab * density);
        m.press();
        this.wake();
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        if (e.pointerType === "mouse" && !this.drag) {
          this.hoverAt(this.layout.indexAt(localX(e)));
        }
      },
      { signal, passive: true },
    );
    el.addEventListener(
      "pointerleave",
      (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          this.hoverAt(-1);
        }
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        const drag: ITabDrag | null = this.drag;
        const m: TabMotion | null = this.motion;
        if (!drag || !m || e.pointerId !== drag.id) {
          return;
        }
        const { layout, density } = this;
        const displacement: number = e.clientX - drag.startX;
        if (Math.abs(displacement) > TAB_BAR_TAP_SLOP) {
          drag.moved = true;
        }
        if (!drag.moved) {
          return;
        }
        const x: number = localX(e);
        const raw: number = x - drag.anchor * layout.tab;
        const first: number = layout.center(0);
        const last: number = layout.center(layout.count - 1);
        const center: number = clamp(raw, first, last);
        const reach: number = layout.geometry.edgeTravel;
        const excess: number = raw - center;
        const stretched: number =
          reach > 0 && excess !== 0
            ? center +
              Math.sign(excess) *
                reach *
                (1 - 1 / ((Math.abs(excess) / reach) * 0.55 + 1))
            : center;
        m.moveTo(stretched * density, layout.tab * density, true);
        m.dragOffset(displacement * density);
        this.wake();
      },
      { signal, passive: true },
    );
    const end = (e: PointerEvent, cancelled: boolean) => {
      const drag: ITabDrag | null = this.drag;
      const m: TabMotion | null = this.motion;
      if (!drag || !m || e.pointerId !== drag.id) {
        return;
      }
      this.drag = null;
      const { layout, density } = this;
      const target: number = cancelled
        ? this.options.selected
        : layout.indexAt(localX(e));
      m.moveTo(layout.center(target) * density, layout.tab * density);
      m.release();
      if (!cancelled && target !== this.options.selected) {
        navigator.vibrate?.(4);
        this.options.onSelect(target);
      }
      this.wake();
    };
    el.addEventListener("pointerup", (e: PointerEvent) => end(e, false), {
      signal,
    });
    el.addEventListener("pointercancel", (e: PointerEvent) => end(e, true), {
      signal,
    });
    el.addEventListener(
      "lostpointercapture",
      (e: PointerEvent) => end(e, false),
      { signal },
    );
    el.addEventListener(
      "contextmenu",
      (e: PointerEvent) => e.preventDefault(),
      { signal },
    );
    return () => stop.abort();
  }

  private hoverAt(index: number) {
    if (index === this.hoverIndex && index >= 0) {
      return;
    }
    if (index < 0) {
      this.hover.target(0, TAB_BAR_HOVER_OUT);
    } else {
      if (index !== this.hoverIndex) {
        this.hover.reset(0);
      }
      this.hoverIndex = index;
      this.hover.target(1, TAB_BAR_HOVER_IN);
    }
    this.wake();
  }

  wake() {
    this.engine?.wake();
  }

  private currentDensity(): number {
    return Math.min(window.devicePixelRatio || 1, TAB_BAR_MAX_DENSITY);
  }

  private advance(): boolean {
    const m: TabMotion | null = this.motion;
    if (!m) {
      return false;
    }
    const now: number = performance.now();
    const elapsed: number =
      this.last === 0 ? TAB_BAR_DEFAULT_INTERVAL / 2 : (now - this.last) / 1000;
    const seconds: number = reducedMotionQuery?.matches
      ? 10
      : Math.min(
          elapsed,
          TAB_BAR_DEFAULT_INTERVAL * TAB_BAR_MAX_SKIPPED_FRAMES,
        );
    this.last = now;
    m.advance(seconds);
    this.hover.advance(seconds);
    const running: boolean =
      m.needsFrame || this.drag !== null || !this.hover.isSettled;
    if (!running) {
      this.last = 0;
    }
    return running;
  }

  backdrops(): Iterable<Backdrop> {
    const b: Backdrop | null = this.backdrop();
    return b ? [b] : [];
  }

  reset() {
    if (this.gl) {
      forgetRenderers(this.gl);
    }
    this.gl = null;
    this.blur.forget();
    this.layers.forget();
    this.rowNormal.forget();
    this.rowSelected.forget();
    this.drawnKey = "";
  }

  render(frame: IGlassLayerFrame): boolean {
    const density: number = this.currentDensity();
    const { layout, options } = this;
    const r: DOMRect = this.element.getBoundingClientRect();
    const count: number = Math.max(options.count, 0);
    if (r.width < 1 || r.height < 1 || count === 0) {
      return false;
    }
    const geometry: ITabBarGeometry = options.geometry ?? TAB_BAR_GEOMETRY;
    const resized: boolean = layout.update(r.width, r.height, count, geometry);
    if (this.gl !== frame.gl) {
      this.reset();
      this.gl = frame.gl;
    }
    const selected: number = clamp(options.selected, 0, count - 1);
    if (!this.motion) {
      this.motion = new TabMotion(
        density,
        layout.center(selected) * density,
        layout.tab * density,
        layout.lensHeight * density,
      );
    }
    const m: TabMotion = this.motion;
    if (density !== this.density || resized) {
      this.density = density;
      m.setDensity(density, layout.lensHeight * density);
      m.setBar(layout.width, layout.height);
      m.snapTo(layout.center(selected) * density, layout.tab * density);
      this.drawnKey = "";
    }
    const running: boolean = this.advance();
    if (
      r.bottom + TAB_BAR_MARGIN < 0 ||
      r.right + TAB_BAR_MARGIN < 0 ||
      r.top - TAB_BAR_MARGIN > window.innerHeight ||
      r.left - TAB_BAR_MARGIN > window.innerWidth
    ) {
      return running;
    }
    const b: Backdrop | null = this.backdrop();
    const source: IGlassLayerSource | null = b ? frame.source(b) : null;
    if (!source || !this.ctx) {
      return running;
    }
    const { gl }: IGlassLayerFrame = frame;
    const renderers: ITabRenderers = renderersFor(gl, density);
    this.paintRows(gl, density);
    const dark: boolean = this.dark;
    const key = `${r.left},${r.top},${r.width},${r.height},${source.version},${source.box.x},${source.box.y},${source.box.w},${source.box.h},${this.version},${this.rowsVersion},${dark},${density}`;
    const moving: boolean = running || m.needsFrame;
    if (!moving && key === this.drawnKey) {
      return running;
    }
    this.drawnKey = moving ? "" : key;

    const margin: number = TAB_BAR_MARGIN;
    const width: number = Math.max(
      1,
      Math.round((r.width + 2 * margin) * density),
    );
    const height: number = Math.max(
      1,
      Math.round((r.height + 2 * margin) * density),
    );
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const surface: ISurface = {
      x: (r.left - margin) * density,
      y: (r.top - margin) * density,
      width,
      height,
    };

    const length: number = Math.max(layout.width, layout.height);
    const short: number = Math.min(layout.width, layout.height);
    const liftPoints: number =
      geometry.puff ??
      (length >= 120 ? 16 - 12 * clamp((short - 44) / 116, 0, 1) : 16);
    const puff: number = 1 + (liftPoints * m.puffProgress) / length;
    const fullWidth: number = layout.width * density;
    const fraction: number = clamp(m.panelOffset / fullWidth, -1, 1);
    const shift: number =
      geometry.inset *
      density *
      Math.sign(fraction) *
      easeOut(Math.abs(fraction));
    const barCenterX: number = (r.left + r.width / 2) * density + shift;
    const barCenterY: number = (r.top + r.height / 2) * density;
    const halfW: number = (r.width / 2) * density * puff;
    const halfH: number = (r.height / 2) * density * puff;
    const bar: RectF = this.barRect.set(
      barCenterX - halfW,
      barCenterY - halfH,
      barCenterX + halfW,
      barCenterY + halfH,
    );

    const lift: number = clamp(m.liftProgress, 0, 1.2);
    const rowWidth: number = r.width * density;
    const rowHeight: number = r.height * density;
    const restHeight: number = layout.lensHeight * density;
    const growX: number = geometry.growX * density * lift;
    const growY: number = geometry.growY * density * lift;
    const lensW: number = (m.widthPx + growX) * m.scaleX;
    const lensH: number = (restHeight + growY) * m.scaleY;
    const lensX: number = m.centerPx + m.driftPx;
    const lens: ITabLens = {
      visible: true,
      centerX: barCenterX + (lensX - rowWidth / 2) * puff,
      centerY: barCenterY,
      halfWidth: (lensW / 2) * puff,
      halfHeight: (lensH / 2) * puff,
      height: restHeight + growY,
      lift,
    };

    const glass: SurfaceState = this.glass;
    glass.incoming.copy(bar);
    glass.captureBounds.copy(bar).inset(-16 * density, -16 * density);
    glass.lockedFieldStep = 0;
    glass.radiusX = halfH;
    glass.radiusY = halfH;
    glass.hasSource = false;
    glass.smoothing = 0;
    glass.lensHeight = 0;
    glass.lensAmount = 0;
    glass.materialProgress = 0;
    glass.surfaceOpacity = 1;
    glass.dark = dark;
    glass.trigger.tintColor = TAB_BAR_TRACK_FILL;
    glass.trigger.tintOpacity =
      geometry.equal && !dark ? TAB_BAR_TRACK_FILL_ALPHA : 0;
    const glow: number = geometry.equal ? 0 : m.glowProgress;
    const radius: number =
      Math.min(0.75 * short, 80) * density * (1 + 3 * m.dissipationProgress);
    glass.pressX = lens.centerX;
    glass.pressY = barCenterY;
    glass.pressRadius = radius;
    glass.poolGain = 0.1 * glow;
    glass.pressLift = 0.015 * glow;
    glass.rimLift = 0.25 * glow;

    const foreground: TRgba = dark ? [1, 1, 1, 1] : [0, 0, 0, 1];
    const accent: TRgba = options.accent ?? foreground;
    const content: TRgba =
      options.content ?? (dark ? [1, 1, 1, 0.55] : [0, 0, 0, 0.5]);
    const press: number = clamp(lift, 0, 1);
    renderers.tabs.draw(
      renderers.menu,
      {
        surface,
        source,
        glass,
        blur: this.blur,
        layers: this.layers,
        rowNormal: this.rowNormal,
        rowSelected: this.rowSelected,
        rowWidth,
        rowHeight,
        barCenterX,
        barCenterY,
        puff,
        firstTab: layout.center(0) * density,
        step: layout.step * density,
        count,
        sourceScale: geometry.equal ? 1 : 1 + TAB_BAR_SOURCE_SCALE * press,
        accent,
        content,
        hoverIndex: this.hoverIndex,
        hover: this.hover.value,
        lens,
        highlight: press,
        dark,
        segmented: geometry.equal,
      },
      () => frame.target(width, height),
    );
    frame.present(this.ctx, width, height);
    if (this.element.dataset.glassMode !== "gl") {
      this.element.dataset.glassMode = "gl";
    }
    return running;
  }

  private paintRows(gl: WebGL2RenderingContext, density: number) {
    const { layout } = this;
    const width: number = Math.max(1, Math.round(layout.width * density));
    const height: number = Math.max(1, Math.round(layout.height * density));
    const key = `${width},${height},${density},${layout.count},${this.rowsVersion}`;
    if (
      key === this.rowsKey &&
      this.rowNormal.texture &&
      this.rowSelected.texture
    ) {
      return;
    }
    this.rowsKey = key;
    this.uploads++;
    for (const [index, canvas] of this.rows.entries()) {
      canvas.width = width;
      canvas.height = height;
      const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
      if (!ctx) {
        continue;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i: number = 0; i < layout.count; i++) {
        const element: HTMLElement | null = this.options.slot(i, index === 1);
        if (!element) {
          continue;
        }
        const rect: DOMRect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          continue;
        }
        ctx.save();
        ctx.translate(
          (layout.center(i) - rect.width / 2) * density,
          (layout.height / 2 - rect.height / 2) * density,
        );
        ctx.scale(density, density);
        DomPainter.paint(ctx, element, {
          origin: rect,
          onStale: () => this.repaint(),
        });
        ctx.restore();
      }
    }
    this.rowNormal.upload(gl, this.rows[0], this.uploads);
    this.rowSelected.upload(gl, this.rows[1], this.uploads);
  }
}

export { GlassTabBar };
