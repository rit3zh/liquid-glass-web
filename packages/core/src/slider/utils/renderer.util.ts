import vertexSource from "../../shaders/shared/fullscreen.vert.glsl";
import sliderSource from "../../shaders/slider/slider.frag.glsl";
import { Program } from "../../primitives/program";
import type { ISliderRenderer } from "../interface";

const renderers: WeakMap<WebGL2RenderingContext, ISliderRenderer> = new WeakMap<
  WebGL2RenderingContext,
  ISliderRenderer
>();

function rendererFor(gl: WebGL2RenderingContext): ISliderRenderer {
  let r: ISliderRenderer | undefined = renderers.get(gl);
  if (!r) {
    const vertex: WebGLShader | null = gl.createShader(gl.VERTEX_SHADER);
    if (!vertex) {
      throw new Error("createShader failed");
    }
    gl.shaderSource(vertex, vertexSource);
    gl.compileShader(vertex);
    r = {
      program: new Program(gl, vertex, sliderSource),
      vao: gl.createVertexArray(),
    };
    gl.deleteShader(vertex);
    renderers.set(gl, r);
  }
  return r;
}

export { rendererFor, renderers };
