class Program {
  readonly program: WebGLProgram;
  private readonly locations: Map<string, WebGLUniformLocation | null> =
    new Map<string, WebGLUniformLocation | null>();

  constructor(
    private readonly gl: WebGL2RenderingContext,
    vertex: WebGLShader,
    fragmentSource: string,
  ) {
    const shader: WebGLShader | null = gl.createShader(gl.FRAGMENT_SHADER);
    if (!shader) {
      throw new Error("createShader failed");
    }
    gl.shaderSource(shader, fragmentSource);
    gl.compileShader(shader);
    if (
      !gl.getShaderParameter(shader, gl.COMPILE_STATUS) &&
      !gl.isContextLost()
    ) {
      throw new Error(
        `glass menu shader: ${gl.getShaderInfoLog(shader) ?? "compile failed"}`,
      );
    }
    const program: WebGLProgram = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, shader);
    gl.linkProgram(program);
    gl.deleteShader(shader);
    if (
      !gl.getProgramParameter(program, gl.LINK_STATUS) &&
      !gl.isContextLost()
    ) {
      throw new Error(
        `glass menu program: ${gl.getProgramInfoLog(program) ?? "link failed"}`,
      );
    }
    this.program = program;
  }

  u(name: string): WebGLUniformLocation | null {
    let location: WebGLUniformLocation | null | undefined =
      this.locations.get(name);
    if (location === undefined) {
      location = this.gl.getUniformLocation(this.program, name);
      this.locations.set(name, location);
    }
    return location;
  }
}

export { Program };
