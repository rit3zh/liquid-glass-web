import {
  SWITCH_COLOR_SECONDS,
  SWITCH_DEFAULT_INTERVAL,
  SWITCH_LIFT,
  SWITCH_LIFTED_HEIGHT,
  SWITCH_LIFTED_WIDTH,
  SWITCH_MARGIN,
  SWITCH_MAX_DENSITY,
  SWITCH_MINIMUM_LIFT_SECONDS,
  SWITCH_PADDING,
  SWITCH_TAP_SLOP,
  SWITCH_THUMB_HEIGHT,
  SWITCH_THUMB_WIDTH,
  SWITCH_TRAVEL,
  SWITCH_UNLIFT,
  SWITCH_VALUE,
  SWITCH_VELOCITY,
  SWITCH_WIDTH,
} from "../constants/switch.const";
import { darkQuery, reducedMotionQuery } from "../utils/media-query.util";
import type { Backdrop } from "../backdrop/backdrop";
import { Spring } from "../primitives/spring";
import { GlassEngine } from "../engine/engine";
import type {
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
} from "../engine/interface";
import type { IRect, TRgba } from "../interface";
import type { ISliderRenderer } from "../slider/interface";
import { rendererFor, renderers } from "../slider/utils/renderer.util";
import { mixRgba, premultiply } from "../utils/color.util";
import { clamp } from "../utils/math.util";
import { capturePointer } from "../utils/pointer.util";
import type {
  ISwitchDrag,
  ISwitchOptions,
  TSwitchColorScheme,
} from "./interface";

class GlassSwitch implements IGlassLayer {
  private options: ISwitchOptions;
  private readonly engine: GlassEngine | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly value: Spring = new Spring(0.001, 0.01);
  private readonly lift: Spring = new Spring(0.001, 0.015);
  private readonly velocity: Spring = new Spring(0.01, 0.05);
  private previous: number;
  private color: number;
  private fraction: number;
  private liftedFor: number = 0;
  private liftWanted: boolean = false;
  private releasePending: boolean = false;
  private drag: ISwitchDrag | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private last: number = 0;
  private drawnKey: string = "";
  private version: number = 0;
  private detach: (() => void) | null = null;

  constructor(
    readonly element: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    readonly backdrop: () => Backdrop | null,
    options: ISwitchOptions,
  ) {
    this.options = options;
    this.engine = GlassEngine.get();
    this.ctx = canvas.getContext("2d");
    this.fraction = options.checked ? 1 : 0;
    this.value.reset(this.fraction);
    this.previous = this.fraction;
    this.color = this.fraction;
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
    delete this.element.dataset.glassMode;
  }

  setOptions(options: ISwitchOptions) {
    this.options = options;
    this.version++;
    if (options.disabled && this.drag) {
      this.endDrag(true);
    }
    const target: number = options.checked ? 1 : 0;
    if (!this.drag && this.fraction !== target) {
      this.fraction = target;
      this.value.target(target, SWITCH_VALUE);
    }
    this.wake();
  }

  toggle() {
    if (this.options.disabled || this.drag) {
      return;
    }
    this.press();
    this.settle(!this.options.checked);
    this.release();
  }

  get dark(): boolean {
    const scheme: TSwitchColorScheme = this.options.colorScheme;
    return scheme === "auto" ? (darkQuery?.matches ?? true) : scheme === "dark";
  }

  private press() {
    this.releasePending = false;
    if (!this.liftWanted) {
      this.liftedFor = 0;
    }
    this.liftWanted = true;
    this.lift.target(1, SWITCH_LIFT);
    this.wake();
  }

  private release() {
    if (this.liftWanted) {
      this.releasePending = true;
    }
    this.wake();
  }

  private settle(on: boolean) {
    this.fraction = on ? 1 : 0;
    this.value.target(this.fraction, SWITCH_VALUE);
    if (on !== this.options.checked) {
      navigator.vibrate?.(4);
      this.options.onCheckedChange(on);
    }
  }

  private listen(): () => void {
    const el: HTMLElement = this.element;
    const stop: AbortController = new AbortController();
    const { signal }: AbortController = stop;
    el.addEventListener(
      "pointerdown",
      (e: PointerEvent) => {
        if (
          this.options.disabled ||
          this.drag ||
          (e.pointerType === "mouse" && e.button !== 0)
        ) {
          return;
        }
        this.drag = {
          id: e.pointerId,
          startX: e.clientX,
          startFraction: this.fraction,
          moved: false,
        };
        capturePointer(el, e.pointerId);
        this.press();
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        const drag: ISwitchDrag | null = this.drag;
        if (!drag || e.pointerId !== drag.id) {
          return;
        }
        const dx: number = e.clientX - drag.startX;
        drag.moved ||= Math.abs(dx) > SWITCH_TAP_SLOP;
        if (!drag.moved) {
          return;
        }
        this.fraction = clamp(drag.startFraction + dx / SWITCH_TRAVEL, 0, 1);
        this.value.target(this.fraction, SWITCH_VALUE);
        this.wake();
      },
      { signal, passive: true },
    );
    const end = (e: PointerEvent, cancelled: boolean) => {
      if (this.drag && e.pointerId === this.drag.id) {
        this.endDrag(cancelled);
      }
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

  private endDrag(cancelled: boolean) {
    const drag: ISwitchDrag | null = this.drag;
    this.drag = null;
    if (!drag) {
      return;
    }
    if (cancelled) {
      this.fraction = this.options.checked ? 1 : 0;
      this.value.target(this.fraction, SWITCH_VALUE);
    } else {
      this.settle(drag.moved ? this.fraction >= 0.5 : !this.options.checked);
    }
    this.release();
  }

  wake() {
    this.engine?.wake();
  }

  private advance(): boolean {
    const now: number = performance.now();
    const elapsed: number =
      this.last === 0 ? SWITCH_DEFAULT_INTERVAL / 2 : (now - this.last) / 1000;
    const seconds: number = reducedMotionQuery?.matches
      ? 10
      : Math.min(elapsed, SWITCH_DEFAULT_INTERVAL * 2.5);
    this.last = now;
    this.value.advance(seconds);
    const speed: number =
      seconds > 0
        ? (this.value.value - this.previous) / Math.min(seconds, 0.1)
        : 0;
    this.previous = this.value.value;
    this.velocity.target(
      reducedMotionQuery?.matches ? 0 : speed,
      SWITCH_VELOCITY,
    );
    this.velocity.advance(seconds);
    if (this.liftWanted) {
      this.liftedFor = Math.min(
        this.liftedFor + seconds,
        SWITCH_MINIMUM_LIFT_SECONDS,
      );
    }
    if (this.releasePending && this.liftedFor >= SWITCH_MINIMUM_LIFT_SECONDS) {
      this.releasePending = false;
      this.liftWanted = false;
      this.lift.target(0, SWITCH_UNLIFT);
    }
    this.lift.advance(seconds);
    const target: number = this.drag?.moved
      ? this.fraction
      : Math.round(this.fraction);
    if (this.drag?.moved) {
      this.color = target;
    } else {
      const step: number = seconds / SWITCH_COLOR_SECONDS;
      this.color =
        this.color < target
          ? Math.min(this.color + step, target)
          : Math.max(this.color - step, target);
    }
    const running: boolean =
      this.drag !== null ||
      this.releasePending ||
      !this.value.isSettled ||
      !this.lift.isSettled ||
      !this.velocity.isSettled ||
      Math.abs(this.velocity.value) > 0.001 ||
      this.color !== target;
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
  }

  render(frame: IGlassLayerFrame): boolean {
    const density: number = Math.min(
      window.devicePixelRatio || 1,
      SWITCH_MAX_DENSITY,
    );
    if (this.gl !== frame.gl) {
      this.gl = frame.gl;
      this.drawnKey = "";
    }
    const running: boolean = this.advance();
    const r: DOMRect = this.element.getBoundingClientRect();
    const m: number = SWITCH_MARGIN;
    if (
      r.width < 1 ||
      r.bottom + m < 0 ||
      r.top - m > window.innerHeight ||
      r.right + m < 0 ||
      r.left - m > window.innerWidth
    ) {
      return running;
    }
    const b: Backdrop | null = this.backdrop();
    const source: IGlassLayerSource | null = b ? frame.source(b) : null;
    if (!source || !this.ctx) {
      return running;
    }
    const dark: boolean = this.dark;
    const key = `${r.left},${r.top},${r.width},${r.height},${source.version},${source.box.x},${source.box.y},${source.box.w},${source.box.h},${this.version},${dark},${density}`;
    if (!running && key === this.drawnKey) {
      return running;
    }
    this.drawnKey = running ? "" : key;

    const d: number = density;
    const width: number = Math.max(1, Math.round((r.width + 2 * m) * d));
    const height: number = Math.max(1, Math.round((r.height + 2 * m) * d));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    const k: number = r.width / SWITCH_WIDTH;
    const lift: number = Math.max(this.lift.value, 0);
    const rest: number = clamp(1 - lift, 0, 1);
    const v: number = Math.abs(this.velocity.value) / 50;
    const stretchX: number = 1 / (1 - clamp(v * 0.75, -0.2, 0.2));
    const stretchY: number = 1 - clamp(v * 0.25, -0.2, 0.2);
    const lensWidth: number =
      SWITCH_THUMB_WIDTH + (SWITCH_LIFTED_WIDTH - SWITCH_THUMB_WIDTH) * lift;
    const lensHeight: number =
      SWITCH_THUMB_HEIGHT + (SWITCH_LIFTED_HEIGHT - SWITCH_THUMB_HEIGHT) * lift;
    const centerX: number =
      r.left +
      (SWITCH_PADDING +
        SWITCH_THUMB_WIDTH / 2 +
        SWITCH_TRAVEL * this.value.value) *
        k;
    const centerY: number = r.top + r.height / 2;

    const on: TRgba =
      this.options.on ??
      (dark ? [0.188, 0.82, 0.345, 1] : [0.204, 0.78, 0.349, 1]);
    const off: TRgba =
      this.options.off ??
      (dark ? [0.349, 0.349, 0.369, 1] : [0.773, 0.773, 0.78, 1]);
    const thumb: TRgba = this.options.thumb ?? [1, 1, 1, 1];
    const track: TRgba = mixRgba(off, on, clamp(this.color, 0, 1));

    const { gl }: IGlassLayerFrame = frame;
    const { program, vao }: ISliderRenderer = rendererFor(gl);
    frame.target(width, height);
    gl.viewport(0, 0, width, height);
    gl.bindVertexArray(vao);
    gl.useProgram(program.program);
    const u = (name: string): WebGLUniformLocation | null => program.u(name);
    gl.uniform2f(u("uSurfaceOrigin"), (r.left - m) * d, (r.top - m) * d);
    gl.uniform2f(u("uSurfaceSize"), width, height);
    gl.uniform1f(u("uDensity"), d);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(u("uPage"), 0);
    const box: IRect = source.box;
    gl.uniform4f(u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.uniform1f(u("uPageTexels"), source.width / box.w / d);
    gl.uniform1f(u("uPageMaxLod"), source.maxLod);
    gl.uniform4f(u("uTrack"), r.left * d, r.top * d, r.right * d, r.bottom * d);
    gl.uniform4f(u("uTrackColor"), ...premultiply(track));
    gl.uniform1f(u("uFillEnd"), r.left * d);
    gl.uniform4f(u("uFillColor"), 0, 0, 0, 0);
    for (const [index, name] of ["uMinimum", "uMaximum"].entries()) {
      gl.activeTexture(gl.TEXTURE1 + index);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.uniform1i(u(name), 1 + index);
      gl.uniform4f(u(`${name}Rect`), 0, 0, 0, 0);
    }
    gl.uniform2f(u("uThumbCenter"), centerX * d, centerY * d);
    gl.uniform2f(
      u("uThumbHalf"),
      (lensWidth / 2) * stretchX * k * d,
      (lensHeight / 2) * stretchY * k * d,
    );
    gl.uniform1f(u("uLift"), lift);
    gl.uniform1f(u("uRest"), rest);
    gl.uniform1f(u("uBlur"), lift > 0 ? 6 * d * rest : 0);
    gl.uniform1f(u("uBelowAmount"), (50 + (9 - 50) * lift) * d);
    gl.uniform4f(u("uRestColor"), ...premultiply(thumb));
    gl.uniform1f(u("uShadow"), 0);
    gl.uniform1f(u("uRingOpacity"), (dark ? 0.4 : 0.15) * clamp(lift, 0, 1));
    gl.uniform1f(u("uKeyThreshold"), Math.cos((2 * Math.PI) / 3));
    gl.uniform1f(u("uRimBlur"), 8 * d * clamp(lift, 0, 1));
    gl.uniform1f(u("uDispersion"), 0.25);
    gl.uniform1f(u("uLiftShadow"), (dark ? 0.2 : 0.12) * clamp(lift, 0, 1));
    gl.uniform1f(u("uOpacity"), this.options.disabled ? 0.5 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    frame.present(this.ctx, width, height);
    if (this.element.dataset.glassMode !== "gl") {
      this.element.dataset.glassMode = "gl";
    }
    return running;
  }
}

export { GlassSwitch };
