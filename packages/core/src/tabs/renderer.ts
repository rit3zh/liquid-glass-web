import vertexSource from "../shaders/shared/fullscreen.vert.glsl";
import {
  TAB_RENDERER_IDLE_DARK,
  TAB_RENDERER_IDLE_LIGHT,
  TAB_RENDERER_THUMB_DARK,
  TAB_RENDERER_THUMB_LIGHT,
} from "../constants/tab-renderer.const";
import composeSource from "../shaders/tabs/compose.frag.glsl";
import sceneSource from "../shaders/tabs/scene.frag.glsl";
import { Program } from "../primitives/program";
import type { IRect, TRgba } from "../interface";
import type { MenuRenderer } from "../menu/renderer";
import type { ITabDraw } from "./interface";

class TabRenderer {
  private readonly scene: Program;
  private readonly compose: Program;
  private readonly vao: WebGLVertexArrayObject | null;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly density: number,
  ) {
    const vertex: WebGLShader | null = gl.createShader(gl.VERTEX_SHADER);
    if (!vertex) {
      throw new Error("createShader failed");
    }
    gl.shaderSource(vertex, vertexSource);
    gl.compileShader(vertex);
    this.scene = new Program(gl, vertex, sceneSource);
    this.compose = new Program(gl, vertex, composeSource);
    gl.deleteShader(vertex);
    this.vao = gl.createVertexArray();
  }

  draw(menu: MenuRenderer, p: ITabDraw, bindTarget: () => void) {
    const { gl } = this;
    const { surface, layers }: ITabDraw = p;
    layers.ensure(gl, surface.width, surface.height);

    menu.prepare(p.glass);
    menu.begin(surface, layers.framebuffer(0));
    menu.drawRegular(p.glass, p.source, p.blur);
    menu.end();

    gl.bindVertexArray(this.vao);
    gl.disable(gl.BLEND);
    const lifted: boolean = p.lens.visible && p.lens.lift > 0;

    if (lifted) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, layers.framebuffer(1));
      gl.viewport(0, 0, surface.width, surface.height);
      const reach: number = 6 * this.density;
      const left: number = Math.max(
        Math.floor(p.lens.centerX - p.lens.halfWidth - reach - surface.x),
        0,
      );
      const right: number = Math.min(
        Math.ceil(p.lens.centerX + p.lens.halfWidth + reach - surface.x),
        surface.width,
      );
      const top: number = Math.max(
        Math.floor(p.lens.centerY - p.lens.halfHeight - reach - surface.y),
        0,
      );
      const bottom: number = Math.min(
        Math.ceil(p.lens.centerY + p.lens.halfHeight + reach - surface.y),
        surface.height,
      );
      if (right > left && bottom > top) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(left, surface.height - bottom, right - left, bottom - top);
        this.bind(this.scene, p);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
      }
    }

    bindTarget();
    gl.viewport(0, 0, surface.width, surface.height);
    const program: Program = this.compose;
    this.bind(program, p);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, lifted ? layers.textureAt(1) : null);
    gl.uniform1i(program.u("uScene"), 4);
    gl.uniform2f(
      program.u("uSceneAlloc"),
      layers.allocWidth,
      layers.allocHeight,
    );
    gl.uniform4f(program.u("uContent"), ...p.content);
    gl.uniform2f(program.u("uHover"), p.hoverIndex, p.hover);
    gl.uniform1f(program.u("uLensVisible"), p.lens.visible ? 1 : 0);
    gl.uniform1f(program.u("uHighlight"), p.highlight);
    gl.uniform1f(program.u("uDark"), p.dark ? 1 : 0);
    gl.uniform2f(
      program.u("uAberration"),
      (p.lens.height / 19) * p.lens.lift,
      p.lens.height / 1.8,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bind(program: Program, p: ITabDraw) {
    const { gl, density } = this;
    const { surface, layers, lens }: ITabDraw = p;
    gl.useProgram(program.program);
    gl.uniform2f(program.u("uSurfaceOrigin"), surface.x, surface.y);
    gl.uniform2f(program.u("uSurfaceSize"), surface.width, surface.height);
    gl.uniform1f(program.u("uDensity"), density);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, layers.textureAt(0));
    gl.uniform1i(program.u("uBar"), 0);
    gl.uniform2f(program.u("uBarAlloc"), layers.allocWidth, layers.allocHeight);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, p.source.texture);
    gl.uniform1i(program.u("uPage"), 1);
    const box: IRect = p.source.box;
    gl.uniform4f(program.u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, p.rowNormal.texture);
    gl.uniform1i(program.u("uRowNormal"), 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, p.rowSelected.texture);
    gl.uniform1i(program.u("uRowSelected"), 3);

    gl.uniform2f(program.u("uRowSize"), p.rowWidth, p.rowHeight);
    gl.uniform2f(program.u("uBarCenter"), p.barCenterX, p.barCenterY);
    gl.uniform1f(program.u("uPuff"), p.puff);
    gl.uniform3f(program.u("uTabs"), p.firstTab, p.step, p.count);
    gl.uniform1f(program.u("uSourceScale"), p.sourceScale);
    gl.uniform4f(program.u("uAccent"), ...p.accent);

    const h: number = lens.height;
    const lift: number = lens.lift;
    gl.uniform2f(program.u("uLensCenter"), lens.centerX, lens.centerY);
    gl.uniform2f(program.u("uLensHalf"), lens.halfWidth, lens.halfHeight);
    gl.uniform1f(program.u("uLensHeight"), h);
    gl.uniform1f(program.u("uLift"), lift);
    gl.uniform1f(program.u("uMaterialOpacity"), lift);
    gl.uniform1f(program.u("uRest"), 1 - lift);
    gl.uniform1f(program.u("uBelowAmount"), 9 * density * lift);
    gl.uniform2f(program.u("uInner"), 0.1 * h * lift, -0.15 * h * lift);
    gl.uniform2f(program.u("uPortal"), 0.16 * h * lift, -0.2 * h * lift);
    gl.uniform1f(program.u("uKeyThreshold"), Math.cos((2 * Math.PI) / 3));
    gl.uniform1f(program.u("uRingOpacity"), 0.1 * lift);
    const idle: [TRgba, TRgba, TRgba] = p.segmented
      ? p.dark
        ? TAB_RENDERER_THUMB_DARK
        : TAB_RENDERER_THUMB_LIGHT
      : p.dark
        ? TAB_RENDERER_IDLE_DARK
        : TAB_RENDERER_IDLE_LIGHT;
    gl.uniform1f(program.u("uSegmented"), p.segmented ? 1 : 0);
    gl.uniform4f(program.u("uIdle0"), ...idle[0]);
    gl.uniform4f(program.u("uIdle1"), ...idle[1]);
    gl.uniform4f(program.u("uIdle2"), ...idle[2]);
  }
}

export { TabRenderer };
