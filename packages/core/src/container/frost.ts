import { BLUR_TAPS } from "../constants/blur.const";
import blurSource from "../shaders/shared/blur.frag.glsl";
import downsampleSource from "../shaders/shared/downsample.frag.glsl";
import { withDefines } from "../utils/shader.util";
import { BlurTarget } from "../primitives/blur-target";
import { Program } from "../primitives/program";
import type { IGlassLayerSource } from "../engine/interface";
import type { IPosition, IRect } from "../interface";
import type { IRegion } from "./interface";

class Frost {
  readonly target: BlurTarget = new BlurTarget();
  private readonly downsample: Program;
  private readonly pass: Program;
  private readonly weights: Float32Array<ArrayBuffer> = new Float32Array(
    BLUR_TAPS,
  );
  private readonly offsets: Float32Array<ArrayBuffer> = new Float32Array(
    BLUR_TAPS,
  );
  private centerWeight: number = 1;
  origin: IPosition = { x: 0, y: 0 };

  constructor(
    private readonly gl: WebGL2RenderingContext,
    vertex: WebGLShader,
  ) {
    this.downsample = new Program(gl, vertex, downsampleSource);
    this.pass = new Program(gl, vertex, withDefines(blurSource, { BLUR_TAPS }));
  }

  run(
    source: IGlassLayerSource,
    region: IRegion,
    sigma: number,
    density: number,
  ) {
    const { gl, target } = this;
    const scale: number = sigma > 20 ? 8 : sigma > 10 ? 4 : sigma > 5 ? 2 : 1;
    const width: number = Math.max(1, Math.ceil(region.width / scale));
    const height: number = Math.max(1, Math.ceil(region.height / scale));
    target.ensure(gl, width, height);
    target.width = width;
    target.height = height;
    target.scale = scale;
    this.origin = { x: region.left, y: region.top };
    const box: IRect = source.box;
    const key = `${region.left},${region.top},${width},${height},${sigma.toFixed(3)},${source.version},${box.x},${box.y},${box.w},${box.h}`;
    if (target.cached(key)) {
      return;
    }
    gl.viewport(0, 0, width, height);
    const texelsPerPx: number = source.width / box.w / density;
    const down: Program = this.downsample;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(0));
    gl.useProgram(down.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(down.u("uSource"), 0);
    gl.uniform4f(down.u("uSourceBox"), box.x, box.y, box.w, box.h);
    gl.uniform2f(down.u("uNodeOrigin"), region.left, region.top);
    gl.uniform1f(down.u("uScale"), scale);
    gl.uniform1f(down.u("uDensity"), density);
    gl.uniform1f(
      down.u("uLod"),
      Math.min(Math.max(Math.log2(scale * texelsPerPx), 0), source.maxLod),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const local: number = sigma / scale;
    if (local >= 0.3) {
      const count: number = this.kernel(local);
      const pass: Program = this.pass;
      gl.useProgram(pass.program);
      gl.uniform1i(pass.u("uSource"), 0);
      gl.uniform2f(pass.u("uTexSize"), target.allocWidth, target.allocHeight);
      gl.uniform2f(
        pass.u("uMaxUv"),
        (width - 0.5) / target.allocWidth,
        (height - 0.5) / target.allocHeight,
      );
      gl.uniform1f(pass.u("uCenterWeight"), this.centerWeight);
      gl.uniform1fv(pass.u("uWeights"), this.weights);
      gl.uniform1fv(pass.u("uOffsets"), this.offsets);
      gl.uniform1i(pass.u("uCount"), count);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(1));
      gl.bindTexture(gl.TEXTURE_2D, target.textureAt(0));
      gl.uniform2f(pass.u("uTexel"), 1 / target.allocWidth, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer(0));
      gl.bindTexture(gl.TEXTURE_2D, target.textureAt(1));
      gl.uniform2f(pass.u("uTexel"), 0, 1 / target.allocHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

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

  release() {
    this.target.release(this.gl);
  }
}

export { Frost };
