import { CONTAINER_MAX_SHAPES } from "../../constants/container.const";
import containerSource from "../../shaders/container/container.frag.glsl";
import vertexSource from "../../shaders/shared/fullscreen.vert.glsl";
import { withDefines } from "../../utils/shader.util";
import { Program } from "../../primitives/program";
import { Frost } from "../frost";
import type { IContainerRenderer } from "../interface";

const renderers: WeakMap<WebGL2RenderingContext, IContainerRenderer> =
  new WeakMap<WebGL2RenderingContext, IContainerRenderer>();

function rendererFor(gl: WebGL2RenderingContext): IContainerRenderer {
  let r: IContainerRenderer | undefined = renderers.get(gl);
  if (!r) {
    const vertex: WebGLShader | null = gl.createShader(gl.VERTEX_SHADER);
    if (!vertex) {
      throw new Error("createShader failed");
    }
    gl.shaderSource(vertex, vertexSource);
    gl.compileShader(vertex);
    r = {
      program: new Program(
        gl,
        vertex,
        withDefines(containerSource, { MAX_SHAPES: CONTAINER_MAX_SHAPES }),
      ),
      frost: new Frost(gl, vertex),
      vao: gl.createVertexArray(),
    };
    gl.deleteShader(vertex);
    renderers.set(gl, r);
  }
  return r;
}

export { rendererFor, renderers };
