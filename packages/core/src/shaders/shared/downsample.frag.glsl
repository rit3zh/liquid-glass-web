#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uSource;
uniform vec4 uSourceBox;
uniform vec2 uNodeOrigin;
uniform float uScale;
uniform float uDensity;
uniform float uLod;
void main() {
  vec2 p = uNodeOrigin + gl_FragCoord.xy * uScale;
  vec2 uv = (p / uDensity - uSourceBox.xy) / uSourceBox.zw;
  outColor = textureLod(uSource, uv, uLod);
}
