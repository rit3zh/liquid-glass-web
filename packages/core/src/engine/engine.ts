import fragmentSource from "../shaders/engine/engine.frag.glsl";
import vertexSource from "../shaders/shared/fullscreen.vert.glsl";
import {
  ENGINE_KEY_SIZE,
  ENGINE_LINGER,
  ENGINE_MAX_DPR,
  ENGINE_REPORT_INTERVAL,
  ENGINE_RESTORE_TIMEOUT,
  ENGINE_UNIFORMS,
  ENGINE_WATCHDOG,
} from "../constants/engine.const";
import { GLASS_VARIANTS } from "../constants/optics.const";
import type { Backdrop } from "../backdrop/backdrop";
import { DomBackdrop } from "../backdrop/dom-backdrop";
import type {
  IBackdropImage,
  IMediaBackdropOptions,
} from "../backdrop/interface";
import { MediaBackdrop } from "../backdrop/media-backdrop";
import type { IGlassOptics, IRect } from "../interface";
import { readRadius } from "../utils/style.util";
import type {
  IFrameTally,
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
  IGlassStats,
  IGlassViewHandle,
  ITextureRecord,
  IView,
  IViewOptions,
  TGlassScheduler,
  TUniforms,
} from "./interface";
import { marginOf, sameOptics, sizeScale } from "./utils/optics.util";
import { rafScheduler } from "./utils/scheduler.util";

class GlassEngine {
  private static instance: GlassEngine | null | undefined;
  private static scheduler: TGlassScheduler = rafScheduler;

  static setScheduler(scheduler: TGlassScheduler) {
    GlassEngine.scheduler = scheduler;
  }

  static get(): GlassEngine | null {
    if (GlassEngine.instance !== undefined) {
      return GlassEngine.instance;
    }
    if (typeof document === "undefined") {
      return null;
    }
    try {
      GlassEngine.instance = new GlassEngine();
    } catch {
      GlassEngine.instance = null;
    }
    return GlassEngine.instance;
  }

  canvas: HTMLCanvasElement = document.createElement("canvas");
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private uniforms: TUniforms | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private readonly textures: Map<Backdrop, ITextureRecord> = new Map<
    Backdrop,
    ITextureRecord
  >();
  private readonly views: Set<IView> = new Set<IView>();
  private readonly layers: Set<IGlassLayer> = new Set<IGlassLayer>();
  private layerFrame: IGlassLayerFrame;
  readonly maxTextureSize: number;
  private lost: boolean = false;
  private lostTimer: number = 0;
  private scheduled: boolean = false;
  private scheduledAt: number = 0;
  private readonly reported: Map<string, number> = new Map<string, number>();
  private awakeUntil: number = 0;
  private shared: Pick<IRect, "h" | "w"> = { w: 0, h: 0 };
  private readonly backdrops: Set<Backdrop> = new Set<Backdrop>();
  private readonly nextKey: Float64Array<ArrayBuffer> = new Float64Array(
    ENGINE_KEY_SIZE,
  );
  private scratch: HTMLCanvasElement | null = null;
  private readonly listeners: Set<(stats: IGlassStats) => void> = new Set<
    (stats: IGlassStats) => void
  >();
  private tally: IFrameTally = {
    frames: 0,
    draws: 0,
    uploads: 0,
    cpu: 0,
    since: performance.now(),
  };

  private constructor() {
    this.gl = this.createContext();
    this.layerFrame = this.makeLayerFrame();
    const maxTexture: unknown = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE);
    this.maxTextureSize = typeof maxTexture === "number" ? maxTexture : 4096;
    this.setup();
    this.listen();
  }

  private createContext(): WebGL2RenderingContext {
    const canvas: HTMLCanvasElement = this.canvas;
    const gl: WebGL2RenderingContext | null = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      throw new Error("WebGL2 unavailable");
    }
    canvas.addEventListener("webglcontextlost", (e: Event) => {
      if (canvas !== this.canvas) {
        return;
      }
      e.preventDefault();
      this.lost = true;
      window.clearTimeout(this.lostTimer);
      this.lostTimer = window.setTimeout(
        () => this.replaceContext(),
        ENGINE_RESTORE_TIMEOUT,
      );
    });
    canvas.addEventListener("webglcontextrestored", () => {
      if (canvas !== this.canvas) {
        return;
      }
      window.clearTimeout(this.lostTimer);
      this.recover();
    });
    return gl;
  }

  private replaceContext() {
    if (!this.lost) {
      return;
    }
    this.canvas = document.createElement("canvas");
    try {
      this.gl = this.createContext();
    } catch {
      this.lostTimer = window.setTimeout(
        () => this.replaceContext(),
        ENGINE_RESTORE_TIMEOUT * 4,
      );
      return;
    }
    this.layerFrame = this.makeLayerFrame();
    this.recover();
  }

  private recover() {
    this.lost = false;
    this.textures.clear();
    this.setup();
    for (const v of this.views) {
      v.dirty = true;
    }
    for (const layer of this.layers) {
      try {
        layer.reset();
      } catch (error) {
        this.fail(error);
      }
    }
    this.wake();
  }

  private makeLayerFrame(): IGlassLayerFrame {
    const gl: WebGL2RenderingContext = this.gl;
    return {
      gl,
      source: (b: Backdrop): IGlassLayerSource | null => {
        const record: ITextureRecord | undefined = this.textures.get(b);
        const box: IRect | null = b.box();
        return record && box ? { ...record, box } : null;
      },
      target: (w: number, h: number) => {
        this.ensureShared(w, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      },
      present: (ctx: CanvasRenderingContext2D, w: number, h: number) => {
        ctx.globalCompositeOperation = "copy";
        ctx.drawImage(this.canvas, 0, this.shared.h - h, w, h, 0, 0, w, h);
      },
    };
  }

  private setup() {
    const { gl } = this;
    const compile = (type: number, source: string): WebGLShader => {
      const shader: WebGLShader | null = gl.createShader(type);
      if (!shader) {
        throw new Error("createShader failed");
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (
        !gl.getShaderParameter(shader, gl.COMPILE_STATUS) &&
        !gl.isContextLost()
      ) {
        throw new Error(
          `glass shader: ${gl.getShaderInfoLog(shader) ?? "compile failed"}`,
        );
      }
      return shader;
    };
    const program: WebGLProgram = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (
      !gl.getProgramParameter(program, gl.LINK_STATUS) &&
      !gl.isContextLost()
    ) {
      throw new Error(
        `glass program: ${gl.getProgramInfoLog(program) ?? "link failed"}`,
      );
    }
    this.program = program;
    this.uniforms = Object.fromEntries(
      ENGINE_UNIFORMS.map(
        (name: string): [string, WebGLUniformLocation | null] => [
          name,
          gl.getUniformLocation(program, name),
        ],
      ),
    );
    this.vao = gl.createVertexArray();
    this.shared = { w: 0, h: 0 };
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
  }

  private listen() {
    const wake = () => this.wake();
    const opts: AddEventListenerOptions = { capture: true, passive: true };
    for (const type of [
      "scroll",
      "pointerdown",
      "pointermove",
      "pointerup",
      "wheel",
      "keydown",
      "transitionrun",
      "transitionend",
      "animationstart",
      "animationend",
    ]) {
      window.addEventListener(type, wake, opts);
    }
    window.addEventListener("resize", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    new MutationObserver(wake).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"],
      subtree: true,
    });
  }

  wake(ms: number = ENGINE_LINGER) {
    this.awakeUntil = Math.max(this.awakeUntil, performance.now() + ms);
    this.schedule();
  }

  private schedule() {
    const now: number = performance.now();
    if (this.scheduled && now - this.scheduledAt < ENGINE_WATCHDOG) {
      return;
    }
    const stalled: boolean = this.scheduled;
    this.scheduled = true;
    this.scheduledAt = now;
    if (stalled) {
      requestAnimationFrame(this.frame);
    } else {
      GlassEngine.scheduler(this.frame);
    }
  }

  private fail(error: unknown) {
    const message: string =
      typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : String(error);
    const now: number = performance.now();
    const last: number | undefined = this.reported.get(message);
    if (last !== undefined && now - last < ENGINE_REPORT_INTERVAL) {
      return;
    }
    this.reported.set(message, now);
    queueMicrotask(() => {
      throw error;
    });
  }

  private restoreState() {
    const { gl } = this;
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
  }

  createDomBackdrop(root: HTMLElement): Backdrop {
    return new DomBackdrop(root, () => this.wake(), this.maxTextureSize);
  }

  createMediaBackdrop(
    root: HTMLElement,
    options?: IMediaBackdropOptions,
  ): Backdrop {
    return new MediaBackdrop(root, () => this.wake(), options);
  }

  releaseBackdrop(backdrop: Backdrop) {
    const record: ITextureRecord | undefined = this.textures.get(backdrop);
    if (record) {
      this.gl.deleteTexture(record.texture);
    }
    this.textures.delete(backdrop);
    backdrop.destroy();
  }

  register(options: IViewOptions): IGlassViewHandle {
    const optics: IGlassOptics = options.optics ?? GLASS_VARIANTS.regular;
    const view: IView = {
      element: options.element,
      canvas: options.canvas,
      ctx: options.canvas.getContext("2d"),
      style: getComputedStyle(options.element),
      backdrop: options.backdrop,
      optics,
      margin: -1,
      opticsVersion: 0,
      live: options.live ?? false,
      visible: true,
      dirty: true,
      key: new Float64Array(ENGINE_KEY_SIZE),
      observer: new IntersectionObserver(
        (entries: Array<IntersectionObserverEntry>) => {
          for (const entry of entries) {
            view.visible = entry.isIntersecting;
          }
          this.wake();
        },
        { rootMargin: "64px" },
      ),
    };
    view.observer.observe(view.element);
    this.views.add(view);
    this.wake();
    return {
      setOptics: (next: IGlassOptics) => {
        if (sameOptics(next, view.optics)) {
          return;
        }
        view.optics = next;
        view.opticsVersion++;
        view.dirty = true;
        this.wake();
      },
      setLive: (live: boolean) => {
        if (live === view.live) {
          return;
        }
        view.live = live;
        this.wake();
      },
      invalidate: () => {
        view.dirty = true;
        this.wake();
      },
      destroy: () => {
        view.observer.disconnect();
        this.views.delete(view);
      },
    };
  }

  private applyMargin(view: IView, margin: number) {
    if (margin === view.margin) {
      return;
    }
    view.margin = margin;
    const style: CSSStyleDeclaration = view.canvas.style;
    style.left = `${-margin}px`;
    style.top = `${-margin}px`;
    style.width = `calc(100% + ${2 * margin}px)`;
    style.height = `calc(100% + ${2 * margin}px)`;
    view.dirty = true;
  }

  addLayer(layer: IGlassLayer): () => void {
    this.layers.add(layer);
    this.wake();
    return () => {
      this.layers.delete(layer);
    };
  }

  private ensureShared(w: number, h: number) {
    if (this.shared.w < w || this.shared.h < h) {
      const step = 256;
      this.shared = {
        w: Math.max(this.shared.w, Math.ceil(w / step) * step),
        h: Math.max(this.shared.h, Math.ceil(h / step) * step),
      };
      this.canvas.width = this.shared.w;
      this.canvas.height = this.shared.h;
    }
  }

  subscribe(listener: (stats: IGlassStats) => void): () => void {
    this.listeners.add(listener);
    return (): boolean => this.listeners.delete(listener);
  }

  private frame = () => {
    this.scheduled = false;
    if (document.hidden || this.lost) {
      return;
    }
    const t0: number = performance.now();
    const dpr: number = Math.min(window.devicePixelRatio || 1, ENGINE_MAX_DPR);

    const backdrops: Set<Backdrop> = this.backdrops;
    backdrops.clear();
    let live: boolean = false;
    for (const v of this.views) {
      const b: Backdrop | null = v.backdrop();
      if (b) {
        backdrops.add(b);
      }
      live ||= v.live && v.visible;
    }
    for (const layer of this.layers) {
      try {
        for (const b of layer.backdrops()) {
          backdrops.add(b);
        }
      } catch (error) {
        this.fail(error);
      }
    }
    for (const b of backdrops) {
      try {
        b.poll();
        live ||= b.live;
        this.upload(b);
      } catch (error) {
        this.fail(error);
      }
    }

    let drew: boolean = false;
    for (const v of this.views) {
      try {
        if (this.update(v, dpr)) {
          drew = true;
        }
      } catch (error) {
        this.fail(error);
        this.restoreState();
      }
    }
    for (const layer of this.layers) {
      try {
        if (layer.render(this.layerFrame)) {
          drew = true;
        }
      } catch (error) {
        this.fail(error);
        this.restoreState();
      }
    }

    const t1: number = performance.now();
    this.tally.frames++;
    this.tally.cpu += t1 - t0;
    if (drew) {
      this.awakeUntil = Math.max(this.awakeUntil, t1 + ENGINE_LINGER);
    }
    this.report(t1);
    if (live || drew || t1 < this.awakeUntil) {
      this.schedule();
    } else {
      this.report(t1, true);
    }
  };

  private report(now: number, force: boolean = false) {
    const elapsed: number = now - this.tally.since;
    if (elapsed < 500 && !force) {
      return;
    }
    if (this.listeners.size) {
      const per: number = 1000 / Math.max(elapsed, 1);
      const stats: IGlassStats = {
        fps: force ? 0 : Math.round(this.tally.frames * per),
        draws: Math.round(this.tally.draws * per),
        uploads: Math.round(this.tally.uploads * per),
        cpu: this.tally.frames ? this.tally.cpu / this.tally.frames : 0,
        views: this.views.size,
      };
      for (const l of this.listeners) {
        l(stats);
      }
    }
    this.tally = { frames: 0, draws: 0, uploads: 0, cpu: 0, since: now };
  }

  private upload(b: Backdrop) {
    if (b.failed) {
      return;
    }
    const record: ITextureRecord | undefined = this.textures.get(b);
    if (record && record.version === b.version) {
      return;
    }
    const image: IBackdropImage | null = b.image();
    if (!image) {
      return;
    }
    const { gl } = this;
    let { source, width, height }: IBackdropImage = image;
    const max: number = this.maxTextureSize;
    if (width > max || height > max) {
      const s: number = max / Math.max(width, height);
      const scratch: HTMLCanvasElement = (this.scratch ??=
        document.createElement("canvas"));
      scratch.width = Math.floor(width * s);
      scratch.height = Math.floor(height * s);
      scratch
        .getContext("2d")
        ?.drawImage(source, 0, 0, scratch.width, scratch.height);
      source = scratch;
      width = scratch.width;
      height = scratch.height;
    }
    let texture: WebGLTexture | undefined = record?.texture;
    if (!texture) {
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, texture);
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try {
      if (record && record.width === width && record.height === height) {
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      } else {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      }
    } catch {
      b.failed = true;
      gl.deleteTexture(texture);
      this.textures.delete(b);
      for (const v of this.views) {
        if (v.backdrop() === b) {
          v.element.dataset.glassMode = "fallback";
        }
      }
      return;
    } finally {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    this.textures.set(b, {
      texture,
      version: b.version,
      width,
      height,
      maxLod: Math.floor(Math.log2(Math.max(width, height))),
    });
    this.tally.uploads++;
  }

  private update(v: IView, dpr: number): boolean {
    if (!v.visible) {
      return false;
    }
    const b: Backdrop | null = v.backdrop();
    const tex: ITextureRecord | null | undefined = b && this.textures.get(b);
    const box: IRect | null | undefined = b?.box();
    if (!b || !tex || !box) {
      return false;
    }
    const el: HTMLElement = v.element;
    const rect: DOMRect = el.getBoundingClientRect();
    const ow: number = el.offsetWidth;
    const oh: number = el.offsetHeight;
    if (rect.width < 1 || rect.height < 1 || ow < 1 || oh < 1) {
      return false;
    }
    const radius: number = readRadius(v.style, ow, oh);

    const next: Float64Array<ArrayBuffer> = this.nextKey;
    next[0] = rect.left;
    next[1] = rect.top;
    next[2] = rect.width;
    next[3] = rect.height;
    next[4] = box.x;
    next[5] = box.y;
    next[6] = box.w;
    next[7] = box.h;
    next[8] = tex.version;
    next[9] = v.opticsVersion;
    next[10] = dpr;
    next[11] = radius;
    next[12] = ow;
    next[13] = oh;
    let same: boolean = !v.dirty;
    for (let i: number = 0; same && i < ENGINE_KEY_SIZE; i++) {
      same = v.key[i] === next[i];
    }
    if (same) {
      return false;
    }
    v.key.set(next);
    v.dirty = false;
    if (el.dataset.glassMode !== "gl") {
      el.dataset.glassMode = "gl";
    }
    this.draw(v, rect, ow, oh, radius, box, tex, dpr);
    this.tally.draws++;
    return true;
  }

  private draw(
    v: IView,
    rect: DOMRect,
    ow: number,
    oh: number,
    radiusCss: number,
    box: IRect,
    tex: ITextureRecord,
    dpr: number,
  ) {
    const { gl, uniforms: u } = this;
    if (!u || !v.ctx) {
      return;
    }
    const o: IGlassOptics = v.optics;
    const scale: number = rect.width / ow;
    const size: number = sizeScale(o, ow, oh);
    this.applyMargin(v, marginOf(o, size));
    const m: number = v.margin;
    const w: number = Math.max(1, Math.round((ow + 2 * m) * dpr));
    const h: number = Math.max(1, Math.round((oh + 2 * m) * dpr));
    if (v.canvas.width !== w || v.canvas.height !== h) {
      v.canvas.width = w;
      v.canvas.height = h;
    }
    this.ensureShared(w, h);

    const px: number = w / ((ow + 2 * m) * scale);
    const half: [number, number] = [rect.width / 2, rect.height / 2];
    const most: number = Math.min(half[0], half[1]);
    const r: number = Math.min(radiusCss * scale, most);
    const reach: number = Math.min(r * 1.4, most);
    const power: number =
      r > 0 && reach > r * 1.001
        ? 2 + 0.95 * Math.min((reach / r - 1) / 0.4, 1)
        : 2;

    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex.texture);
    gl.uniform1i(u.uTex, 0);
    gl.uniform4f(u.uTexBox, box.x, box.y, box.w, box.h);
    gl.uniform2f(u.uTexSize, tex.width, tex.height);
    gl.uniform1f(u.uMaxLod, tex.maxLod);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform2f(u.uOrigin, rect.left - m * scale, rect.top - m * scale);
    gl.uniform1f(u.uDpr, px);
    gl.uniform2f(u.uCenter, rect.left + half[0], rect.top + half[1]);
    gl.uniform2f(u.uHalf, half[0], half[1]);
    gl.uniform1f(u.uReach, reach);
    gl.uniform1f(u.uPower, power);
    gl.uniform4f(u.uRefract, o.a, o.b, o.c, o.d);
    gl.uniform1f(u.uRefractPower, o.power);
    gl.uniform1f(u.uDispersion, o.dispersion);
    gl.uniform1f(u.uBlur, o.blur);
    gl.uniform1f(u.uNoise, o.noise);
    gl.uniform1f(u.uSaturation, o.saturation);
    gl.uniform4f(u.uGlow, o.glowWeight, o.glowBias, o.glowEdge0, o.glowEdge1);
    gl.uniform1f(u.uGlowAngle, o.glowAngle);
    gl.uniform1i(u.uModel, o.model === "edge" ? 1 : 0);
    gl.uniform1f(u.uZoom, o.zoom);
    gl.uniform1f(u.uEdge, o.edge * size * scale);
    gl.uniform1f(u.uFalloff, o.falloff * size * scale);
    gl.uniform1f(u.uFringe, o.fringe);
    gl.uniform4f(u.uTint, o.tint[0], o.tint[1], o.tint[2], o.tint[3]);
    gl.uniform1f(u.uLight, o.light);
    gl.uniform1f(u.uShadow, o.shadow);
    gl.uniform1f(u.uShadowBlur, o.shadowBlur * size * scale);
    gl.uniform1f(u.uShadowY, o.shadowOffset * size * scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    v.ctx.globalCompositeOperation = "copy";
    v.ctx.drawImage(this.canvas, 0, this.shared.h - h, w, h, 0, 0, w, h);
  }
}

export { GlassEngine };
