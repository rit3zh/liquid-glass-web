precision highp float;
precision highp sampler2D;
out vec4 outColor;
uniform vec2 uSurfaceOrigin;
uniform vec2 uSurfaceSize;

vec2 surfacePoint() {
  return uSurfaceOrigin + vec2(gl_FragCoord.x, uSurfaceSize.y - gl_FragCoord.y);
}
