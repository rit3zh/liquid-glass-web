class BlurTarget {
  private textures: [WebGLTexture, WebGLTexture] | null = null;
  private framebuffers: [WebGLFramebuffer, WebGLFramebuffer] | null = null;
  allocWidth: number = 0;
  allocHeight: number = 0;
  width: number = 0;
  height: number = 0;
  scale: number = 1;
  private key: string = "";

  get texture(): WebGLTexture | null {
    return this.textures?.[0] ?? null;
  }

  ensure(gl: WebGL2RenderingContext, width: number, height: number): boolean {
    if (
      this.textures &&
      width <= this.allocWidth &&
      height <= this.allocHeight
    ) {
      return false;
    }
    this.release(gl);
    this.allocWidth = Math.ceil(Math.max(width, this.allocWidth) / 64) * 64;
    this.allocHeight = Math.ceil(Math.max(height, this.allocHeight) / 64) * 64;
    const make = (): [WebGLTexture, WebGLFramebuffer] => {
      const texture: WebGLTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        this.allocWidth,
        this.allocHeight,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const framebuffer: WebGLFramebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      return [texture, framebuffer];
    };
    const a: [WebGLTexture, WebGLFramebuffer] = make();
    const b: [WebGLTexture, WebGLFramebuffer] = make();
    this.textures = [a[0], b[0]];
    this.framebuffers = [a[1], b[1]];
    this.key = "";
    return true;
  }

  framebuffer(index: 0 | 1): WebGLFramebuffer | null {
    return this.framebuffers?.[index] ?? null;
  }

  textureAt(index: 0 | 1): WebGLTexture | null {
    return this.textures?.[index] ?? null;
  }

  cached(key: string): boolean {
    if (key === this.key) {
      return true;
    }
    this.key = key;
    return false;
  }

  forget() {
    this.textures = null;
    this.framebuffers = null;
    this.allocWidth = 0;
    this.allocHeight = 0;
    this.key = "";
  }

  release(gl: WebGL2RenderingContext) {
    for (const t of this.textures ?? []) {
      gl.deleteTexture(t);
    }
    for (const f of this.framebuffers ?? []) {
      gl.deleteFramebuffer(f);
    }
    this.forget();
  }
}

export { BlurTarget };
