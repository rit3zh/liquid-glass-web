#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uTexSize;
uniform vec2 uMaxUv;
uniform float uCenterWeight;
uniform float uWeights[BLUR_TAPS];
uniform float uOffsets[BLUR_TAPS];
uniform int uCount;
void main() {
  vec2 uv = gl_FragCoord.xy / uTexSize;
  vec4 sum = texture(uSource, min(uv, uMaxUv)) * uCenterWeight;
  for (int i = 0; i < BLUR_TAPS; i++) {
    if (i >= uCount) break;
    vec2 d = uTexel * uOffsets[i];
    sum += (texture(uSource, clamp(uv + d, vec2(0.0), uMaxUv)) + texture(uSource, clamp(uv - d, vec2(0.0), uMaxUv))) * uWeights[i];
  }
  outColor = sum;
}
