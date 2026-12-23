import {
  SLIDER_CATCH_UP,
  SLIDER_DEFAULT_INTERVAL,
  SLIDER_LIFT,
  SLIDER_LIFT_GROWTH,
  SLIDER_MARGIN_X,
  SLIDER_MARGIN_Y,
  SLIDER_MAX_DENSITY,
  SLIDER_MINIMUM_LIFT_SECONDS,
  SLIDER_SETTLE,
  SLIDER_STRETCH_EXTENT,
  SLIDER_STRETCH_SETTLE,
  SLIDER_THUMB_HEIGHT,
  SLIDER_THUMB_WIDTH,
  SLIDER_TRACK_HEIGHT,
  SLIDER_UNLIFT,
} from "../constants/slider.const";
import { darkQuery, reducedMotionQuery } from "../utils/media-query.util";
import type { Backdrop } from "../backdrop/backdrop";
import { LayerTexture } from "../primitives/layer-texture";
import { Spring } from "../primitives/spring";
import { GlassEngine } from "../engine/engine";
import type {
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
} from "../engine/interface";
import type { IRect, ISurface, TRgba } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import { premultiply } from "../utils/color.util";
import { clamp } from "../utils/math.util";
import { capturePointer } from "../utils/pointer.util";
import type {
  ISliderDrag,
  ISliderOptions,
  ISliderRenderer,
  TSliderColorScheme,
  TSliderEnd,
} from "./interface";
import { rendererFor, renderers } from "./utils/renderer.util";
import { rubberBand, symbolScale, thumbCenterAt } from "./utils/slider.util";

class GlassSlider implements IGlassLayer {
  private options: ISliderOptions;
  private readonly engine: GlassEngine | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly position: Spring = new Spring(0.0005, 0.005);
  private readonly lift: Spring = new Spring(0.001, 0.015);
  private readonly stretch: Spring = new Spring(0.0005, 0.005);
  private liftedFor: number = 0;
  private liftWanted: boolean = false;
  private releasePending: boolean = false;
  private drag: ISliderDrag | null = null;
  private minimumBounce: number = Infinity;
  private maximumBounce: number = Infinity;
  private reported: number;
  private gl: WebGL2RenderingContext | null = null;
  private last: number = 0;
  private drawnKey: string = "";
  private version: number = 0;
  private detach: (() => void) | null = null;
  private readonly symbols: readonly [LayerTexture, LayerTexture] = [
    new LayerTexture(),
    new LayerTexture(),
  ];
  private symbolsVersion: number = 0;
  private symbolsKey: string = "";
  private symbolUploads: number = 0;

  constructor(
    readonly element: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    readonly backdrop: () => Backdrop | null,
    options: ISliderOptions,
  ) {
    this.options = options;
    this.engine = GlassEngine.get();
    this.ctx = canvas.getContext("2d");
    this.reported = options.value;
    this.position.reset(this.progressOf(options.value));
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
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const symbol of [
      this.options.minimumSymbol(),
      this.options.maximumSymbol(),
    ]) {
      if (symbol) {
        symbol.style.opacity = "";
      }
    }
    if (this.gl) {
      for (const t of this.symbols) {
        if (t.texture) {
          this.gl.deleteTexture(t.texture);
        }
        t.forget();
      }
    }
    delete this.element.dataset.glassMode;
  }

  setOptions(options: ISliderOptions) {
    this.options = options;
    this.version++;
    if (!this.drag && options.value !== this.reported) {
      this.reported = options.value;
      this.position.target(this.progressOf(options.value), SLIDER_SETTLE);
    }
    if (options.disabled && this.drag) {
      this.cancel();
    }
    this.wake();
  }

  repaint() {
    this.symbolsVersion++;
    this.wake();
  }

  pulse() {
    this.press();
    this.release();
    this.wake();
  }

  get dark(): boolean {
    const scheme: TSliderColorScheme = this.options.colorScheme;
    return scheme === "auto" ? (darkQuery?.matches ?? true) : scheme === "dark";
  }

  private progressOf(value: number): number {
    const { min, max }: ISliderOptions = this.options;
    return max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
  }

  private valueAt(progress: number): number {
    const { min, max, step }: ISliderOptions = this.options;
    let value: number = min + clamp(progress, 0, 1) * (max - min);
    if (step > 0) {
      value = min + Math.round((value - min) / step) * step;
    }
    return clamp(value, min, max);
  }

  private press() {
    this.releasePending = false;
    if (!this.liftWanted) {
      this.liftedFor = 0;
    }
    this.liftWanted = true;
    this.lift.target(1, SLIDER_LIFT);
  }

  private release() {
    if (this.liftWanted) {
      this.releasePending = true;
    }
  }

  private listen(): () => void {
    const el: HTMLElement = this.element;
    const stop: AbortController = new AbortController();
    const { signal }: AbortController = stop;
    const thumbX = (): number =>
      thumbCenterAt(
        clamp(this.position.value, 0, 1),
        el.getBoundingClientRect().width,
        SLIDER_THUMB_WIDTH / 2,
        0,
      );
    const localX = (e: PointerEvent): number =>
      e.clientX - el.getBoundingClientRect().left;
    el.addEventListener(
      "pointerdown",
      (e: PointerEvent) => {
        if (
          this.options.disabled ||
          (e.pointerType === "mouse" && e.button !== 0)
        ) {
          return;
        }
        const x: number = localX(e);
        const width: number = Math.max(el.getBoundingClientRect().width, 1);
        const y: number =
          e.clientY - el.getBoundingClientRect().top - el.offsetHeight / 2;
        const offset: number = x - thumbX();
        const radius: number = SLIDER_THUMB_HEIGHT / 2;
        const dx: number = Math.max(
          Math.abs(offset) - (SLIDER_THUMB_WIDTH / 2 - radius),
          0,
        );
        const onThumb: boolean = dx * dx + y * y <= radius * radius;
        this.drag = {
          id: e.pointerId,
          startX: x,
          startProgress: onThumb
            ? clamp(this.position.value, 0, 1)
            : clamp(x / width, 0, 1),
          catching: !onThumb,
          start: e.clientX,
          moved: false,
          original: this.reported,
        };
        capturePointer(el, e.pointerId);
        this.press();
        if (!onThumb) {
          this.follow(x);
        }
        this.wake();
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        const drag: ISliderDrag | null = this.drag;
        if (!drag || e.pointerId !== drag.id) {
          return;
        }
        drag.moved ||= Math.abs(e.clientX - drag.start) > 2;
        this.follow(localX(e));
        this.wake();
      },
      { signal, passive: true },
    );
    const end = (e: PointerEvent, cancelled: boolean) => {
      const drag: ISliderDrag | null = this.drag;
      if (!drag || e.pointerId !== drag.id) {
        return;
      }
      if (cancelled) {
        this.cancel();
      } else {
        this.finish();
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
    return () => stop.abort();
  }

  private follow(x: number) {
    const drag: ISliderDrag | null = this.drag;
    if (!drag) {
      return;
    }
    const width: number = Math.max(
      this.element.getBoundingClientRect().width,
      1,
    );
    const raw: number = drag.startProgress + (x - drag.startX) / width;
    const bounded: number = clamp(raw, 0, 1);
    if (drag.catching) {
      this.position.target(bounded, SLIDER_CATCH_UP);
    } else {
      this.position.reset(bounded);
    }
    this.stretch.reset(
      rubberBand((raw - bounded) * width, SLIDER_STRETCH_EXTENT) /
        SLIDER_STRETCH_EXTENT,
    );
    const value: number = this.valueAt(bounded);
    if (value !== this.reported) {
      const { min, max }: ISliderOptions = this.options;
      if (value <= min) {
        this.minimumBounce = 0;
      } else if (value >= max) {
        this.maximumBounce = 0;
      }
      if ((value <= min || value >= max) && this.options.step === 0) {
        navigator.vibrate?.(4);
      } else if (this.options.step > 0) {
        navigator.vibrate?.(2);
      }
      this.reported = value;
      this.options.onValueChange(value);
    }
  }

  private finish() {
    this.drag = null;
    this.position.target(this.progressOf(this.reported), SLIDER_SETTLE);
    this.stretch.target(0, SLIDER_STRETCH_SETTLE);
    this.release();
    this.options.onValueCommit(this.reported);
  }

  private cancel() {
    const drag: ISliderDrag | null = this.drag;
    this.drag = null;
    if (drag) {
      if (this.reported !== drag.original) {
        this.reported = drag.original;
        this.options.onValueChange(drag.original);
      }
      this.position.target(this.progressOf(drag.original), SLIDER_SETTLE);
    }
    this.stretch.target(0, SLIDER_STRETCH_SETTLE);
    this.release();
  }

  wake() {
    this.engine?.wake();
  }

  private advance(): boolean {
    const now: number = performance.now();
    const elapsed: number =
      this.last === 0 ? SLIDER_DEFAULT_INTERVAL / 2 : (now - this.last) / 1000;
    const seconds: number = reducedMotionQuery?.matches
      ? 10
      : Math.min(elapsed, SLIDER_DEFAULT_INTERVAL * 2.5);
    this.last = now;
    this.position.advance(seconds);
    this.stretch.advance(seconds);
    if (this.liftWanted) {
      this.liftedFor = Math.min(
        this.liftedFor + seconds,
        SLIDER_MINIMUM_LIFT_SECONDS,
      );
    }
    if (this.releasePending && this.liftedFor >= SLIDER_MINIMUM_LIFT_SECONDS) {
      this.releasePending = false;
      this.liftWanted = false;
      this.lift.target(0, SLIDER_UNLIFT);
    }
    this.lift.advance(seconds);
    this.minimumBounce += seconds;
    this.maximumBounce += seconds;
    const bouncing: boolean =
      this.minimumBounce < 0.7 || this.maximumBounce < 0.7;
    const running: boolean =
      this.drag !== null ||
      this.releasePending ||
      !this.position.isSettled ||
      !this.lift.isSettled ||
      !this.stretch.isSettled ||
      bouncing;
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
      renderers.delete(this.gl);
    }
    this.gl = null;
    this.drawnKey = "";
    this.symbolsKey = "";
    for (const t of this.symbols) {
      t.forget();
    }
  }

  render(frame: IGlassLayerFrame): boolean {
    const density: number = Math.min(
      window.devicePixelRatio || 1,
      SLIDER_MAX_DENSITY,
    );
    if (this.gl !== frame.gl) {
      this.gl = frame.gl;
      this.drawnKey = "";
    }
    const running: boolean = this.advance();
    const r: DOMRect = this.element.getBoundingClientRect();
    const mx: number = SLIDER_MARGIN_X;
    const my: number = SLIDER_MARGIN_Y;
    if (
      r.width < 1 ||
      r.bottom + my < 0 ||
      r.top - my > window.innerHeight ||
      r.right + mx < 0 ||
      r.left - mx > window.innerWidth
    ) {
      return running;
    }
    const b: Backdrop | null = this.backdrop();
    const source: IGlassLayerSource | null = b ? frame.source(b) : null;
    if (!source || !this.ctx) {
      return running;
    }
    const dark: boolean = this.dark;
    this.paintSymbols(frame.gl, density);
    const key = `${this.symbolsVersion},${r.left},${r.top},${r.width},${r.height},${source.version},${source.box.x},${source.box.y},${source.box.w},${source.box.h},${this.version},${dark},${density}`;
    if (!running && key === this.drawnKey) {
      return running;
    }
    this.drawnKey = running ? "" : key;

    const d: number = density;
    const width: number = Math.max(1, Math.round((r.width + 2 * mx) * d));
    const height: number = Math.max(1, Math.round((r.height + 2 * my) * d));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const surface: ISurface = {
      x: (r.left - mx) * d,
      y: (r.top - my) * d,
      width,
      height,
    };

    const amount: number = this.stretch.value;
    const reach: number = Math.abs(amount) * SLIDER_STRETCH_EXTENT;
    const shift: number = amount * SLIDER_STRETCH_EXTENT * 0.77;
    const trackWidth: number = r.width + reach * 0.73;
    const trackLeft: number = r.left + shift - (trackWidth - r.width) / 2;
    const trackHeight: number =
      SLIDER_TRACK_HEIGHT +
      (Math.max(
        Math.min(0.92 * SLIDER_TRACK_HEIGHT, SLIDER_TRACK_HEIGHT - 4),
        0,
      ) -
        SLIDER_TRACK_HEIGHT) *
        Math.min(Math.abs(amount), 1);
    const centerY: number = r.top + r.height / 2;
    const progress: number = clamp(this.position.value, 0, 1);
    const lift: number = Math.max(this.lift.value, 0);
    const grow: number = 1 + SLIDER_LIFT_GROWTH * lift;
    const fillEnd: number = trackLeft + trackWidth * progress;
    const thumbCenter: number =
      trackLeft +
      thumbCenterAt(
        progress,
        trackWidth,
        (SLIDER_THUMB_WIDTH / 2) * grow,
        lift,
      );

    const fill: TRgba =
      this.options.fill ?? (dark ? [0.039, 0.518, 1, 1] : [0, 0.478, 1, 1]);
    const track: TRgba =
      this.options.track ??
      (dark ? [0.47, 0.47, 0.5, 0.36] : [0.47, 0.47, 0.47, 0.2]);
    const thumb: TRgba = this.options.thumb ?? [1, 1, 1, 1];
    const rest: number = clamp(1 - lift, 0, 1);

    const { gl }: IGlassLayerFrame = frame;
    const { program, vao }: ISliderRenderer = rendererFor(gl);
    frame.target(width, height);
    gl.viewport(0, 0, width, height);
    gl.bindVertexArray(vao);
    gl.useProgram(program.program);
    const u = (name: string): WebGLUniformLocation | null => program.u(name);
    gl.uniform2f(u("uSurfaceOrigin"), surface.x, surface.y);
    gl.uniform2f(u("uSurfaceSize"), surface.width, surface.height);
    gl.uniform1f(u("uDensity"), d);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(u("uPage"), 0);
    const box: IRect = source.box;
    gl.uniform4f(u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.uniform1f(u("uPageTexels"), source.width / box.w / d);
    gl.uniform1f(u("uPageMaxLod"), source.maxLod);
    gl.uniform4f(
      u("uTrack"),
      trackLeft * d,
      (centerY - trackHeight / 2) * d,
      (trackLeft + trackWidth) * d,
      (centerY + trackHeight / 2) * d,
    );
    gl.uniform4f(u("uTrackColor"), ...premultiply(track));
    gl.uniform1f(u("uFillEnd"), fillEnd * d);
    gl.uniform4f(u("uFillColor"), ...premultiply(fill));
    const ends: Array<TSliderEnd> = [
      [
        this.options.minimumSymbol(),
        shift - 0.365 * reach,
        this.minimumBounce,
        "uMinimum",
      ],
      [
        this.options.maximumSymbol(),
        shift + 0.365 * reach,
        this.maximumBounce,
        "uMaximum",
      ],
    ];
    for (const [index, [el, offset, bounce, name]] of ends.entries()) {
      const texture: LayerTexture = this.symbols[index];
      gl.activeTexture(gl.TEXTURE1 + index);
      gl.bindTexture(gl.TEXTURE_2D, texture?.texture ?? null);
      gl.uniform1i(u(name), 1 + index);
      const rect: DOMRect | null =
        el && texture?.texture ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0) {
        const scale: number = symbolScale(bounce);
        gl.uniform4f(
          u(`${name}Rect`),
          (rect.left + rect.width / 2 + offset) * d,
          (rect.top + rect.height / 2) * d,
          (rect.width / 2) * scale * d,
          (rect.height / 2) * scale * d,
        );
      } else {
        gl.uniform4f(u(`${name}Rect`), 0, 0, 0, 0);
      }
    }
    gl.uniform2f(u("uThumbCenter"), thumbCenter * d, centerY * d);
    gl.uniform2f(
      u("uThumbHalf"),
      (SLIDER_THUMB_WIDTH / 2) * grow * d,
      (SLIDER_THUMB_HEIGHT / 2) * grow * d,
    );
    gl.uniform1f(u("uLift"), lift);
    gl.uniform1f(u("uRest"), rest);
    gl.uniform1f(u("uBlur"), lift > 0 ? 6 * d * rest : 0);
    gl.uniform1f(u("uBelowAmount"), 0);
    gl.uniform4f(u("uRestColor"), ...premultiply(thumb));
    gl.uniform1f(u("uShadow"), 0.14 * rest);
    gl.uniform1f(u("uRingOpacity"), (dark ? 0.4 : 0.15) * clamp(lift, 0, 1));
    gl.uniform1f(u("uKeyThreshold"), Math.cos((2 * Math.PI) / 3));
    gl.uniform1f(u("uRimBlur"), 8 * d * clamp(lift, 0, 1));
    gl.uniform1f(u("uDispersion"), 0.25);
    gl.uniform1f(u("uLiftShadow"), (dark ? 0.2 : 0.12) * clamp(lift, 0, 1));
    gl.uniform1f(u("uOpacity"), this.options.disabled ? 0.45 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    frame.present(this.ctx, width, height);
    if (this.element.dataset.glassMode !== "gl") {
      this.element.dataset.glassMode = "gl";
    }
    return running;
  }

  private paintSymbols(gl: WebGL2RenderingContext, density: number) {
    const sources: Array<HTMLElement | null> = [
      this.options.minimumSource(),
      this.options.maximumSource(),
    ];
    const sizes: Array<string> = sources.map(
      (el: HTMLElement | null): string => {
        const r: DOMRect | undefined = el?.getBoundingClientRect();
        return r ? `${r.width}x${r.height}` : "-";
      },
    );
    const key = `${this.symbolsVersion},${density},${sizes.join(",")}`;
    if (key === this.symbolsKey) {
      return;
    }
    this.symbolsKey = key;
    this.symbolUploads++;
    for (const [index, el] of sources.entries()) {
      const texture: LayerTexture = this.symbols[index === 0 ? 0 : 1];
      const rect: DOMRect | undefined = el?.getBoundingClientRect();
      if (!el || !rect || rect.width === 0 || rect.height === 0) {
        continue;
      }
      const canvas: HTMLCanvasElement = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(rect.width * density));
      canvas.height = Math.max(1, Math.round(rect.height * density));
      const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
      if (!ctx) {
        continue;
      }
      ctx.scale(canvas.width / rect.width, canvas.height / rect.height);
      DomPainter.paint(ctx, el, {
        origin: rect,
        onStale: () => this.repaint(),
      });
      texture.upload(gl, canvas, this.symbolUploads);
    }
    for (const symbol of [
      this.options.minimumSymbol(),
      this.options.maximumSymbol(),
    ]) {
      if (symbol && symbol.style.opacity !== "0") {
        symbol.style.opacity = "0";
      }
    }
  }
}

export { GlassSlider };
