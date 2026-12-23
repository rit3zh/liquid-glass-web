import { CONTAINER_MAX_SHAPES } from "../constants/container.const";
import {
  CONTAINER_BLUR,
  CONTAINER_EDGE_REACH,
  CONTAINER_GRID,
  CONTAINER_MAX_DENSITY,
  CONTAINER_PRESENCE,
  CONTAINER_SHADOW_REACH,
  CONTAINER_SOFT_BLUR,
} from "../constants/container.const";
import type { Backdrop } from "../backdrop/backdrop";
import type { BlurTarget } from "../primitives/blur-target";
import { Spring } from "../primitives/spring";
import { GlassEngine } from "../engine/engine";
import type {
  IGlassLayer,
  IGlassLayerFrame,
  IGlassLayerSource,
} from "../engine/interface";
import type { ILight, IRect } from "../interface";
import { clamp01, radiusToSigma } from "../utils/math.util";
import { readRadius } from "../utils/style.util";
import type {
  IContainerRenderer,
  IDrawnShape,
  IGlassShape,
  IGlassShapeHandle,
  IGlassShapeOptions,
  IRegion,
} from "./interface";
import { Touch } from "./touch";
import { isDark } from "./utils/container.util";
import { rendererFor, renderers } from "./utils/renderer.util";

class GlassContainerLayer implements IGlassLayer {
  private readonly engine: GlassEngine | null = GlassEngine.get();
  private readonly shapes: Set<IGlassShape> = new Set<IGlassShape>();
  private host: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private backdrop: () => Backdrop | null = (): null => null;
  private gl: WebGL2RenderingContext | null = null;
  private drawnKey: string = "";
  private version: number = 0;
  private placed: string = "";
  private readonly shapeData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 4,
  );
  private readonly radiusData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 2,
  );
  private readonly tintData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 4,
  );
  private readonly opticData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 4,
  );
  private readonly lookData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 4,
  );
  private readonly lightData: Float32Array<ArrayBuffer> = new Float32Array(
    CONTAINER_MAX_SHAPES * 3,
  );
  private lastFrame: number = 0;

  constructor(private spacing: number) {}

  get supported(): boolean {
    return this.engine !== null;
  }

  mount(
    host: HTMLElement,
    canvas: HTMLCanvasElement,
    backdrop: () => Backdrop | null,
  ): () => void {
    if (!this.engine) {
      return () => {};
    }
    this.host = host;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.backdrop = backdrop;
    this.placed = "";
    this.drawnKey = "";
    const remove = this.engine.addLayer(this);
    return () => {
      remove();
      this.ctx?.clearRect(0, 0, canvas.width, canvas.height);
      for (const shape of this.shapes) {
        delete shape.element.dataset.glassMode;
      }
      this.host = null;
      this.canvas = null;
      this.ctx = null;
    };
  }

  setSpacing(spacing: number) {
    if (spacing !== this.spacing) {
      this.spacing = spacing;
      this.changed();
    }
  }

  add(element: HTMLElement, options: IGlassShapeOptions): IGlassShapeHandle {
    const wake = () => this.engine?.wake();
    const shape: IGlassShape = {
      element,
      style: getComputedStyle(element),
      options,
      touch: null,
      presence: new Spring(0.002, 0.02),
      material: options.variant === "none" ? "regular" : options.variant,
    };
    shape.presence.reset(options.variant === "none" ? 0 : 1);
    const listen = () => {
      if (shape.options.interactive && this.engine) {
        shape.touch ??= new Touch(element, wake);
      } else {
        shape.touch?.destroy();
        shape.touch = null;
      }
    };
    listen();
    this.shapes.add(shape);
    this.changed();
    return {
      update: (next: IGlassShapeOptions) => {
        const last: IGlassShapeOptions = shape.options;
        if (
          next.variant === last.variant &&
          next.blur === last.blur &&
          next.refraction === last.refraction &&
          next.interactive === last.interactive &&
          next.colorScheme === last.colorScheme &&
          String(next.tint) === String(last.tint)
        ) {
          return;
        }
        shape.options = next;
        if (next.variant !== "none") {
          shape.material = next.variant;
        }
        shape.presence.target(
          next.variant === "none" ? 0 : 1,
          CONTAINER_PRESENCE,
        );
        listen();
        this.changed();
      },
      remove: () => {
        shape.touch?.destroy();
        this.shapes.delete(shape);
        delete element.dataset.glassMode;
        this.changed();
      },
    };
  }

  private changed() {
    this.version++;
    this.engine?.wake();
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
    const { host, canvas, ctx } = this;
    if (!host || !canvas || !ctx) {
      return false;
    }
    if (this.gl !== frame.gl) {
      this.gl = frame.gl;
      this.drawnKey = "";
    }
    const b: Backdrop | null = this.backdrop();
    const source: IGlassLayerSource | null = b ? frame.source(b) : null;
    if (!source) {
      return false;
    }
    const density: number = Math.min(
      window.devicePixelRatio || 1,
      CONTAINER_MAX_DENSITY,
    );

    const now: number = performance.now();
    const seconds: number = Math.min((now - this.lastFrame) / 1000, 0.064);
    this.lastFrame = now;
    let animating: boolean = false;
    for (const shape of this.shapes) {
      shape.touch?.advance(now);
      if (!shape.presence.isSettled) {
        shape.presence.advance(seconds);
        this.version++;
        animating = true;
      }
      animating ||= shape.touch?.active ?? false;
    }

    const rects: Array<IDrawnShape> = [];
    let left: number = Infinity;
    let top: number = Infinity;
    let right: number = -Infinity;
    let bottom: number = -Infinity;
    let key: string = `${this.version},${this.spacing},${density},${source.version},${source.box.x},${source.box.y},${source.box.w},${source.box.h}`;
    for (const shape of this.shapes) {
      if (rects.length >= CONTAINER_MAX_SHAPES) {
        break;
      }
      const el: HTMLElement = shape.element;
      const rect: DOMRect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1 || el.offsetWidth < 1) {
        continue;
      }
      if (shape.element.dataset.glassMode !== "gl") {
        shape.element.dataset.glassMode = "gl";
      }
      if (shape.presence.value < 0.002) {
        continue;
      }
      const r: number = readRadius(
        shape.style,
        el.offsetWidth,
        el.offsetHeight,
      );
      const radius: [number, number] = [
        (r * rect.width) / el.offsetWidth,
        (r * rect.height) / el.offsetHeight,
      ];
      const dark: boolean = isDark(shape);
      rects.push({ shape, rect, radius, dark });
      const light: ILight | undefined = shape.touch?.light;
      left = Math.min(left, rect.left);
      top = Math.min(top, rect.top);
      right = Math.max(right, rect.right);
      bottom = Math.max(bottom, rect.bottom);
      key += `|${rect.left},${rect.top},${rect.width},${rect.height},${radius},${dark}`;
      if (light && light.amount > 0) {
        key += `,${light.x},${light.y},${light.amount}`;
      }
    }
    const hostRect: DOMRect = host.getBoundingClientRect();
    key += `|${hostRect.left},${hostRect.top},${hostRect.width}`;
    if (rects.length === 0) {
      if (this.drawnKey !== "empty") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.drawnKey = "empty";
      }
      return animating;
    }
    if (key === this.drawnKey) {
      return animating;
    }
    const casts: boolean = rects.some(
      ({ shape, rect }: IDrawnShape): boolean =>
        shape.material === "regular" && Math.min(rect.width, rect.height) > 60,
    );
    const reach: number =
      (casts ? CONTAINER_SHADOW_REACH : CONTAINER_EDGE_REACH) +
      this.spacing / 4 +
      2;
    if (
      bottom + reach < 0 ||
      top - reach > window.innerHeight ||
      right + reach < 0 ||
      left - reach > window.innerWidth
    ) {
      return animating;
    }
    this.drawnKey = key;

    const hostScale: number =
      hostRect.width / Math.max(host.offsetWidth, 1) || 1;
    const originX: number = hostRect.left + host.clientLeft * hostScale;
    const originY: number = hostRect.top + host.clientTop * hostScale;
    const localLeft: number =
      Math.floor((left - reach - originX) / hostScale / CONTAINER_GRID) *
      CONTAINER_GRID;
    const localTop: number =
      Math.floor((top - reach - originY) / hostScale / CONTAINER_GRID) *
      CONTAINER_GRID;
    const localRight: number =
      Math.ceil((right + reach - originX) / hostScale / CONTAINER_GRID) *
      CONTAINER_GRID;
    const localBottom: number =
      Math.ceil((bottom + reach - originY) / hostScale / CONTAINER_GRID) *
      CONTAINER_GRID;
    const placed = `${localLeft},${localTop},${localRight},${localBottom}`;
    if (placed !== this.placed) {
      this.placed = placed;
      const style: CSSStyleDeclaration = canvas.style;
      style.left = `${localLeft}px`;
      style.top = `${localTop}px`;
      style.width = `${localRight - localLeft}px`;
      style.height = `${localBottom - localTop}px`;
    }
    const viewLeft: number = originX + localLeft * hostScale;
    const viewTop: number = originY + localTop * hostScale;
    const width: number = Math.max(
      1,
      Math.round((localRight - localLeft) * hostScale * density),
    );
    const height: number = Math.max(
      1,
      Math.round((localBottom - localTop) * hostScale * density),
    );
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const d: number = density;
    let frostRadius: number = 0;
    for (const { shape } of rects) {
      const blur: number = shape.options.blur ?? CONTAINER_BLUR[shape.material];
      if (shape.material === "regular" || blur > CONTAINER_SOFT_BLUR) {
        frostRadius = Math.max(frostRadius, blur);
      }
    }
    for (const [i, { shape, rect, radius, dark }] of rects.entries()) {
      const o: IGlassShapeOptions = shape.options;
      const regular: boolean = shape.material === "regular";
      const halfW: number = rect.width / 2;
      const halfH: number = rect.height / 2;
      this.shapeData.set(
        [(rect.left + halfW) * d, (rect.top + halfH) * d, halfW * d, halfH * d],
        i * 4,
      );
      this.radiusData.set([radius[0] * d, radius[1] * d], i * 2);
      this.tintData.set(o.tint ?? [0, 0, 0, 0], i * 4);
      const size: number = Math.min(
        shape.element.offsetWidth,
        shape.element.offsetHeight,
      );
      const large: number = clamp01((size - 56) / 60);
      const blur: number = o.blur ?? CONTAINER_BLUR[shape.material];
      const soft: number = regular
        ? large * 3
        : radiusToSigma(Math.min(blur, CONTAINER_SOFT_BLUR));
      this.opticData.set(
        [
          Math.min(size * 0.34, 19) * d,
          Math.min(10 + size * 0.54, 66) *
            (regular ? 0.64 : 1) *
            (o.refraction ?? 1) *
            d,
          soft * d,
          frostRadius > 0 && (regular || blur > CONTAINER_SOFT_BLUR)
            ? blur / frostRadius
            : 0,
        ],
        i * 4,
      );
      this.lookData.set(
        [regular ? 1 : 0, dark ? 1 : 0, large, clamp01(shape.presence.value)],
        i * 4,
      );
      const light: ILight | undefined = shape.touch?.light;
      this.lightData.set(
        light ? [light.x * d, light.y * d, light.amount] : [0, 0, 0],
        i * 3,
      );
    }

    const { gl }: IGlassLayerFrame = frame;
    const { program, frost, vao }: IContainerRenderer = rendererFor(gl);
    gl.bindVertexArray(vao);
    if (frostRadius > 0) {
      const pad: number =
        (this.spacing / 4 + 4) * d + 2 * radiusToSigma(frostRadius * d);
      const region: IRegion = {
        left: Math.floor(left * d - pad),
        top: Math.floor(top * d - pad),
        width: Math.ceil((right - left) * d + 2 * pad),
        height: Math.ceil((bottom - top) * d + 2 * pad),
      };
      frost.run(source, region, radiusToSigma(frostRadius * d), d);
    }

    frame.target(width, height);
    gl.viewport(0, 0, width, height);
    gl.useProgram(program.program);
    const u = (name: string): WebGLUniformLocation | null => program.u(name);
    gl.uniform2f(u("uSurfaceOrigin"), viewLeft * d, viewTop * d);
    gl.uniform2f(u("uSurfaceSize"), width, height);
    gl.uniform1f(u("uDensity"), d);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(u("uPage"), 0);
    const box: IRect = source.box;
    gl.uniform4f(u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.uniform1f(u("uPageTexels"), source.width / box.w / d);
    gl.uniform1f(u("uPageMaxLod"), source.maxLod);
    const target: BlurTarget = frost.target;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, frostRadius > 0 ? target.texture : null);
    gl.uniform1i(u("uFrost"), 1);
    gl.uniform1f(u("uFrostEnabled"), frostRadius > 0 && target.texture ? 1 : 0);
    gl.uniform2f(u("uFrostOrigin"), frost.origin.x, frost.origin.y);
    gl.uniform2f(
      u("uFrostScale"),
      1 / (target.scale * Math.max(target.allocWidth, 1)),
      1 / (target.scale * Math.max(target.allocHeight, 1)),
    );
    gl.uniform2f(
      u("uFrostMax"),
      (target.width - 0.5) / Math.max(target.allocWidth, 1),
      (target.height - 0.5) / Math.max(target.allocHeight, 1),
    );
    gl.uniform1i(u("uCount"), rects.length);
    gl.uniform1f(u("uSpacing"), this.spacing * d);
    gl.uniform4fv(u("uShape"), this.shapeData);
    gl.uniform2fv(u("uRadius"), this.radiusData);
    gl.uniform4fv(u("uTint"), this.tintData);
    gl.uniform4fv(u("uOptic"), this.opticData);
    gl.uniform4fv(u("uLook"), this.lookData);
    gl.uniform3fv(u("uLight"), this.lightData);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    frame.present(ctx, width, height);
    return true;
  }
}

export { GlassContainerLayer };
