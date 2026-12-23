import {
  MENU_RENDERER_BLUR_REACH,
  MENU_RENDERER_PORTAL_REACH,
  MENU_RENDERER_SHADOW_REACH,
} from "../constants/menu-renderer.const";
import { BLUR_TAPS } from "../constants/blur.const";
import foregroundSource from "../shaders/menu/foreground.frag.glsl";
import regularSource from "../shaders/menu/regular.frag.glsl";
import blurSource from "../shaders/shared/blur.frag.glsl";
import downsampleSource from "../shaders/shared/downsample.frag.glsl";
import vertexSource from "../shaders/shared/fullscreen.vert.glsl";
import { withDefines } from "../utils/shader.util";
import type { BlurTarget } from "../primitives/blur-target";
import type { LayerTexture } from "../primitives/layer-texture";
import { Program } from "../primitives/program";
import { RectF } from "../primitives/rect";
import type { IGlassLayerSource } from "../engine/interface";
import type { IRect, ISurface } from "../interface";
import { radiusToSigma } from "../utils/math.util";
import { GaussianField } from "./gaussian-field";
import type { IMenuForeground, IPlate } from "./interface";
import type { SurfaceState } from "./surface-state";
import { tintAlpha } from "./utils/config.util";

class MenuRenderer {
  private readonly gl: WebGL2RenderingContext;
  private regular!: Program;
  private foreground!: Program;
  private downsample!: Program;
  private blurPass!: Program;
  private vao: WebGLVertexArrayObject | null = null;
  private fieldTexture: WebGLTexture | null = null;
  private fieldTexWidth: number = 0;
  private fieldTexHeight: number = 0;
  private emptyTexture: WebGLTexture | null = null;
  private readonly weights: Float32Array<ArrayBuffer> = new Float32Array(
    BLUR_TAPS,
  );
  private readonly offsets: Float32Array<ArrayBuffer> = new Float32Array(
    BLUR_TAPS,
  );
  private readonly nodeRect: RectF = new RectF();
  private readonly union: RectF = new RectF();
  private readonly shadowRect: RectF = new RectF();
  private readonly foregroundRect: RectF = new RectF();
  private readonly limits: RectF = new RectF();
  private field: GaussianField;
  private fieldActive: boolean = false;
  private fieldGeneration: number = -1;
  private surface: ISurface = { x: 0, y: 0, width: 1, height: 1 };
  private framebuffer: WebGLFramebuffer | null = null;

  constructor(
    gl: WebGL2RenderingContext,
    private readonly density: number,
  ) {
    this.gl = gl;
    this.field = new GaussianField(density * 4);
    this.setup();
  }

  setup() {
    const { gl } = this;
    const vertex: WebGLShader | null = gl.createShader(gl.VERTEX_SHADER);
    if (!vertex) {
      throw new Error("createShader failed");
    }
    gl.shaderSource(vertex, vertexSource);
    gl.compileShader(vertex);
    this.regular = new Program(gl, vertex, regularSource);
    this.foreground = new Program(gl, vertex, foregroundSource);
    this.downsample = new Program(gl, vertex, downsampleSource);
    this.blurPass = new Program(
      gl,
      vertex,
      withDefines(blurSource, { BLUR_TAPS }),
    );
    gl.deleteShader(vertex);
    this.vao = gl.createVertexArray();
    this.fieldTexture = null;
    this.fieldTexWidth = 0;
    this.fieldTexHeight = 0;
    this.fieldGeneration = -1;
    this.emptyTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.emptyTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      1,
      1,
      0,
      gl.RGBA,
      gl.FLOAT,
      new Float32Array(4),
    );
  }

  begin(surface: ISurface, framebuffer: WebGLFramebuffer | null = null) {
    const { gl } = this;
    this.surface = surface;
    this.framebuffer = framebuffer;
    this.limits.set(
      0,
      0,
      window.innerWidth * this.density,
      window.innerHeight * this.density,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, surface.width, surface.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);
    gl.bindVertexArray(this.vao);
  }

  end() {
    const { gl } = this;
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.framebuffer = null;
  }

  private clip(rect: RectF): boolean {
    const s: ISurface = this.surface;
    const left: number = Math.max(Math.floor(rect.left - s.x), 0);
    const right: number = Math.min(Math.ceil(rect.right - s.x), s.width);
    const top: number = Math.max(Math.floor(rect.top - s.y), 0);
    const bottom: number = Math.min(Math.ceil(rect.bottom - s.y), s.height);
    if (right <= left || bottom <= top) {
      return false;
    }
    this.gl.scissor(left, s.height - bottom, right - left, bottom - top);
    return true;
  }

  private bindSurface(program: Program) {
    const { gl, surface } = this;
    gl.useProgram(program.program);
    gl.uniform2f(program.u("uSurfaceOrigin"), surface.x, surface.y);
    gl.uniform2f(program.u("uSurfaceSize"), surface.width, surface.height);
  }

  prepare(state: SurfaceState) {
    const active: boolean = this.field.update(
      state.incoming,
      state.radiusX,
      state.radiusY,
      state.hasSource ? state.source : null,
      state.sourceRadius,
      state.smoothing,
      state.lockedFieldStep,
    );
    this.fieldActive = active;
    if (active && this.field.generation !== this.fieldGeneration) {
      this.fieldGeneration = this.field.generation;
      this.uploadField();
    }
  }

  private uploadField() {
    const { gl, field } = this;
    const w: number = field.width;
    const h: number = field.height;
    if (
      !this.fieldTexture ||
      w > this.fieldTexWidth ||
      h > this.fieldTexHeight
    ) {
      if (this.fieldTexture) {
        gl.deleteTexture(this.fieldTexture);
      }
      this.fieldTexWidth = Math.ceil(w / 64) * 64;
      this.fieldTexHeight = Math.ceil(h / 64) * 64;
      this.fieldTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.fieldTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        this.fieldTexWidth,
        this.fieldTexHeight,
        0,
        gl.RGBA,
        gl.FLOAT,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTexture);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      w,
      h,
      gl.RGBA,
      gl.FLOAT,
      field.rgba.subarray(0, w * h * 4),
    );
  }

  private bindField(program: Program, state: SurfaceState, unit: number) {
    const { gl, field } = this;
    const a: RectF = state.incoming;
    gl.uniform2f(program.u("uCenter"), a.centerX, a.centerY);
    gl.uniform2f(program.u("uHalfSize"), a.width / 2, a.height / 2);
    gl.uniform2f(program.u("uCornerRadii"), state.radiusX, state.radiusY);
    const b: RectF = state.hasSource ? state.source : a;
    gl.uniform1f(program.u("uSecondaryEnabled"), state.hasSource ? 1 : 0);
    gl.uniform2f(program.u("uSecondaryCenter"), b.centerX, b.centerY);
    gl.uniform2f(program.u("uSecondaryHalfSize"), b.width / 2, b.height / 2);
    gl.uniform2f(
      program.u("uSecondaryRadii"),
      state.sourceRadius,
      state.sourceRadius,
    );
    gl.uniform1f(program.u("uSmoothing"), state.smoothing);
    gl.activeTexture(gl.TEXTURE0 + unit);
    const active: boolean = this.fieldActive && this.fieldTexture !== null;
    gl.bindTexture(
      gl.TEXTURE_2D,
      active ? this.fieldTexture : this.emptyTexture,
    );
    gl.uniform1i(program.u("uField"), unit);
    gl.uniform1f(program.u("uFieldEnabled"), active ? 1 : 0);
    const step: number = active ? field.step : 1;
    gl.uniform2f(program.u("uFieldScale"), 1 / step, 1 / step);
    gl.uniform2f(
      program.u("uFieldOffset"),
      active ? -field.originX / step + 0.5 : 0,
      active ? -field.originY / step + 0.5 : 0,
    );
    gl.uniform2f(
      program.u("uFieldExtent"),
      active ? field.width : 1,
      active ? field.height : 1,
    );
    gl.uniform2f(
      program.u("uFieldTexSize"),
      active ? this.fieldTexWidth : 1,
      active ? this.fieldTexHeight : 1,
    );
  }

  private blur(
    target: BlurTarget,
    source: IGlassLayerSource,
    node: RectF,
    sigma: number,
  ) {
    const { gl, density } = this;
    const scale: number = sigma > 20 ? 8 : sigma > 10 ? 4 : sigma > 5 ? 2 : 1;
    const width: number = Math.max(1, Math.ceil(node.width / scale));
    const height: number = Math.max(1, Math.ceil(node.height / scale));
    target.ensure(gl, width, height);
    const box: IRect = source.box;
    const key = `${node.left},${node.top},${node.right},${node.bottom},${sigma.toFixed(3)},${source.version},${box.x},${box.y},${box.w},${box.h}`;
    target.width = width;
    target.height = height;
    target.scale = scale;
    if (target.cached(key)) {
      return;
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, width, height);

    const texelsPerPx: number = source.width / box.w / density;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(0));
    gl.useProgram(this.downsample.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(this.downsample.u("uSource"), 0);
    gl.uniform4f(this.downsample.u("uSourceBox"), box.x, box.y, box.w, box.h);
    gl.uniform2f(this.downsample.u("uNodeOrigin"), node.left, node.top);
    gl.uniform1f(this.downsample.u("uScale"), scale);
    gl.uniform1f(this.downsample.u("uDensity"), density);
    gl.uniform1f(
      this.downsample.u("uLod"),
      Math.min(Math.max(Math.log2(scale * texelsPerPx), 0), source.maxLod),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const local: number = sigma / scale;
    if (local >= 0.3) {
      const count: number = this.kernel(local);
      const program: Program = this.blurPass;
      gl.useProgram(program.program);
      gl.uniform1i(program.u("uSource"), 0);
      gl.uniform2f(
        program.u("uTexSize"),
        target.allocWidth,
        target.allocHeight,
      );
      gl.uniform2f(
        program.u("uMaxUv"),
        (width - 0.5) / target.allocWidth,
        (height - 0.5) / target.allocHeight,
      );
      gl.uniform1f(program.u("uCenterWeight"), this.centerWeight);
      gl.uniform1fv(program.u("uWeights"), this.weights);
      gl.uniform1fv(program.u("uOffsets"), this.offsets);
      gl.uniform1i(program.u("uCount"), count);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(1));
      gl.bindTexture(gl.TEXTURE_2D, target.textureAt(0));
      gl.uniform2f(program.u("uTexel"), 1 / target.allocWidth, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(0));
      gl.bindTexture(gl.TEXTURE_2D, target.textureAt(1));
      gl.uniform2f(program.u("uTexel"), 0, 1 / target.allocHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, this.surface.width, this.surface.height);
    gl.enable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
  }

  private centerWeight: number = 1;

  private kernel(sigma: number): number {
    const radius: number = Math.max(1, Math.ceil(sigma * 3));
    const raw: Array<number> = [];
    let total: number = 0;
    for (let i: number = 0; i <= radius; i++) {
      const w: number = Math.exp((-i * i) / (2 * sigma * sigma));
      raw.push(w);
      total += i === 0 ? w : 2 * w;
    }
    this.centerWeight = (raw[0] ?? 1) / total;
    let count: number = 0;
    for (let i: number = 1; i <= radius && count < BLUR_TAPS; i += 2) {
      const a: number = (raw[i] ?? 0) / total;
      const b: number = (raw[i + 1] ?? 0) / total;
      const w: number = a + b;
      this.weights[count] = w;
      this.offsets[count] = w > 0 ? (i * a + (i + 1) * b) / w : i;
      count++;
    }
    return count;
  }

  drawRegular(
    state: SurfaceState,
    source: IGlassLayerSource,
    target: BlurTarget,
  ) {
    const { gl, density } = this;
    const { config, trigger }: SurfaceState = state;
    const union: RectF = this.union.copy(state.incoming);
    if (state.hasSource) {
      union.union(state.source);
    }
    const t: number = Math.min(Math.max(state.materialProgress, 0), 1);
    const mix = (a: number, b: number): number => a + (b - a) * t;
    const blur: number = Math.max(mix(trigger.blur, config.blur), 0) * density;
    const guard: number =
      Math.max(config.blur, trigger.blur) * density * MENU_RENDERER_BLUR_REACH +
      2;
    const node: RectF = this.nodeRect.guarded(
      state.captureBounds,
      guard,
      this.limits,
    );
    if (node.isEmpty) {
      return;
    }
    this.blur(target, source, node, radiusToSigma(blur));

    const size: number = Math.min(union.width, union.height) / density;
    const large: number = Math.min(Math.max((size - 56) / 60, 0), 1);
    const reach: number =
      (MENU_RENDERER_SHADOW_REACH * large + 4) * density + state.smoothing;
    this.shadowRect.copy(union).inset(-reach, -reach);
    if (!this.clip(this.shadowRect)) {
      return;
    }
    const program: Program = this.regular;
    this.bindSurface(program);
    this.bindField(program, state, 2);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(program.u("uPage"), 1);
    const { box }: IGlassLayerSource = source;
    gl.uniform4f(program.u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.uniform1f(program.u("uPageTexels"), source.width / box.w / density);
    gl.uniform1f(program.u("uPageMaxLod"), source.maxLod);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.uniform1i(program.u("uFrost"), 0);
    const { allocWidth, allocHeight, scale }: BlurTarget = target;
    gl.uniform2f(program.u("uFrostOrigin"), node.left, node.top);
    gl.uniform2f(
      program.u("uFrostScale"),
      1 / (scale * allocWidth),
      1 / (scale * allocHeight),
    );
    gl.uniform2f(
      program.u("uFrostMax"),
      (target.width - 0.5) / allocWidth,
      (target.height - 0.5) / allocHeight,
    );
    gl.uniform1f(program.u("uDensity"), density);
    const bend: number = Math.min(10 + size * 0.54, 66) * 0.64 * density;
    gl.uniform1f(program.u("uLensHeight"), Math.min(size * 0.34, 19) * density);
    gl.uniform1f(
      program.u("uLensAmount"),
      bend *
        (1 - 0.6 * state.clarity) *
        mix(trigger.refraction, config.refraction),
    );
    gl.uniform1f(program.u("uDark"), state.dark ? 1 : 0);
    gl.uniform1f(program.u("uLarge"), large);
    gl.uniform1f(program.u("uClear"), state.clarity);
    gl.uniform1f(
      program.u("uSaturation"),
      mix(trigger.saturation, config.saturation),
    );
    const base: number = state.dark ? 0 : 1;
    const from: [number, number, number] = trigger.tintColor ?? [
      base,
      base,
      base,
    ];
    const to: [number, number, number] = config.tintColor ?? [base, base, base];
    gl.uniform4f(
      program.u("uTint"),
      mix(from[0], to[0]),
      mix(from[1], to[1]),
      mix(from[2], to[2]),
      mix(tintAlpha(trigger), tintAlpha(config)),
    );
    gl.uniform1f(program.u("uRim"), mix(trigger.rim, config.rim));
    gl.uniform1f(program.u("uSurfaceOpacity"), state.surfaceOpacity);
    gl.uniform4f(
      program.u("uPress"),
      state.pressX,
      state.pressY,
      Math.max(state.pressRadius, 1),
      state.poolGain,
    );
    gl.uniform1f(program.u("uPressLift"), state.pressLift);
    gl.uniform1f(program.u("uRimLift"), state.rimLift);
    gl.uniform1f(program.u("uTouch"), state.touch);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  drawForeground(state: SurfaceState, params: IMenuForeground) {
    const { gl, density } = this;
    const rect: RectF = this.foregroundRect.guarded(
      state.captureBounds,
      MENU_RENDERER_PORTAL_REACH * density + 2,
      this.limits,
    );
    if (rect.isEmpty || !this.clip(rect)) {
      return;
    }
    const program: Program = this.foreground;
    this.bindSurface(program);
    this.bindField(program, state, 2);
    gl.uniform1f(program.u("uWarp"), params.warp ? 1 : 0);
    gl.uniform1f(program.u("uLensHeight"), state.lensHeight);
    gl.uniform1f(
      program.u("uLensAmount"),
      state.lensAmount * state.config.refraction,
    );

    const rows: LayerTexture | null = params.rows;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, rows?.texture ?? null);
    gl.uniform1i(program.u("uRows"), 0);
    gl.uniform2f(program.u("uRowsSize"), rows?.width ?? 1, rows?.height ?? 1);
    gl.uniform4f(program.u("uRowsMap"), ...params.rowsMap);
    gl.uniform1f(program.u("uRowsAlpha"), rows?.texture ? params.rowsAlpha : 0);
    gl.uniform1f(program.u("uRowsBlur"), params.rowsSigma);
    const plate: IPlate | null = params.plate;
    if (plate) {
      const r: RectF = plate.rect;
      gl.uniform4f(program.u("uPlate"), r.left, r.top, r.right, r.bottom);
      gl.uniform2f(program.u("uPlateLight"), plate.lightX, r.centerY);
      gl.uniform1f(program.u("uPlateReach"), plate.reach);
      gl.uniform4f(program.u("uPlateInner"), ...plate.inner);
      gl.uniform4f(program.u("uPlateOuter"), ...plate.outer);
      const scale: number = Math.max(
        Math.min(params.rowsMap[2], params.rowsMap[3]),
        0.0001,
      );
      gl.uniform1f(
        program.u("uPlateSoft"),
        Math.max(1 / scale, params.rowsSigma / scale),
      );
    } else {
      gl.uniform4f(program.u("uPlateInner"), 0, 0, 0, 0);
      gl.uniform4f(program.u("uPlateOuter"), 0, 0, 0, 0);
      gl.uniform1f(program.u("uPlateSoft"), 1);
    }

    const trigger: LayerTexture | null = params.trigger;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trigger?.texture ?? null);
    gl.uniform1i(program.u("uTrigger"), 1);
    gl.uniform2f(
      program.u("uTriggerSize"),
      trigger?.width ?? 1,
      trigger?.height ?? 1,
    );
    gl.uniform4f(program.u("uTriggerMap"), ...params.triggerMap);
    gl.uniform1f(
      program.u("uTriggerAlpha"),
      trigger?.texture ? params.triggerAlpha : 0,
    );
    gl.uniform1f(program.u("uTriggerBlur"), params.triggerSigma);
    gl.uniform1f(program.u("uTriggerInside"), params.triggerInside ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  forget() {
    this.vao = null;
    this.fieldTexture = null;
    this.emptyTexture = null;
  }
}

export { MenuRenderer };
