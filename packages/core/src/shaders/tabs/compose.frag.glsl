#version 300 es
#include "./common.glsl"

uniform sampler2D uScene;
uniform vec2 uSceneAlloc;
uniform vec4 uContent;
uniform vec2 uHover;
uniform float uLensVisible;
uniform float uHighlight;
uniform float uDark;
uniform vec2 uAberration;

vec4 icons(vec2 v) {
  vec2 rowPoint = toLayout(v);
  float tab = tabAt(rowPoint.x);
  float m = rowAt(uRowNormal, rowPoint);
  if (m <= 0.0) return vec4(0.0);
  float hover = abs(tab - uHover.x) < 0.5 ? uHover.y : 0.0;
  vec4 color = mix(uContent, uAccent, 0.75 * hover);
  return vec4(color.rgb, 1.0) * color.a * m;
}

vec4 spectral(vec2 p, vec3 f) {
  float band = uLensHeight / 5.0;
  float attenuation = clamp((f.x + band) / band, 0.0, 1.0);
  if (attenuation <= 0.0) return vec4(0.0);
  float coverage = shapeCoverage(f);
  if (coverage <= 0.0) return vec4(0.0);
  vec2 g = f.yz;
  vec2 direction = vec2(0.9659258262890683, -0.2588190451025207);
  vec2 turned = vec2(dot(vec2(direction.x, -direction.y), g), dot(direction.yx, g));
  float amount = -f.x < uAberration.y ? uAberration.x : 0.0;
  vec2 delta = turned.yx * amount;
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  for (int i = 0; i < 7; i++) {
    float offset = (3.0 - float(i)) * (1.0 / 3.0);
    vec4 s = surfaceTexture(uScene, uSceneAlloc, p + delta * offset);
    vec3 c = straight(s);
    float rw = max(1.0 - float(i) * (1.0 / 3.0), 0.0) * 0.5;
    float gw = max(1.0 - abs(float(i) - 3.0) * (1.0 / 3.0), 0.0) * (1.0 / 3.0);
    float bw = max(1.0 - float(6 - i) * (1.0 / 3.0), 0.0) * 0.5;
    color += vec3(c.r * rw, c.g * gw, c.b * bw);
    alpha += s.a;
  }
  alpha = alpha / 7.0 * coverage;
  return vec4(color * alpha, alpha) * attenuation;
}

vec4 vibrant(float mask, vec4 backdrop) {
  return vec4(sheen(straight(backdrop)), 1.0) * mask;
}

float lensShadow(vec2 v) {
  float d = lensField(v - vec2(0.0, 8.0 * uDensity)).x / uDensity + 2.5;
  return 0.05 * exp(-d * d / 18.0) * uLift;
}
float lensLine(vec3 f) {
  float line = clamp(1.0 - abs(f.x) / (0.7 * uDensity), 0.0, 1.0);
  float side = clamp(abs(f.y) * 1.4 - 0.4, 0.0, 1.0);
  return line * mix(mix(0.24, 0.34, side), 0.6 * side, uDark) * uLift;
}
void main() {
  vec2 v = surfacePoint();
  vec4 base = over(icons(v), surfaceTexture(uBar, uBarAlloc, v));
  vec4 lens = vec4(0.0);
  if (uLensVisible > 0.5) {
    vec3 f = lensField(v);
    if (uSegmented > 0.5 && uLift > 0.0 && f.x > -uDensity) base = over(vec4(0.0, 0.0, 0.0, lensShadow(v)), base);
    if (f.x < 2.0 * uDensity) {
      float coverage = shapeCoverage(f);
      if (uLift <= 0.0) {
        if (coverage > 0.0) lens = over(lifted(v), idleBody(v)) * coverage;
      } else {
        vec4 actual = surfaceTexture(uScene, uSceneAlloc, v);
        actual = over(spectral(v, f), actual);
        if (uSegmented > 0.5) {
          vec4 map = displacementMap(f, 11.2 * uDensity);
          actual = over(lifted(v + map.rg * (-17.5 * uDensity * uLift)) * map.b, actual);
        }
        lens = actual * coverage;
        float mask = softEdge(f.x, f.yz, uDensity) * uHighlight;
        if (mask > 0.0) lens = over(vibrant(mask, actual), lens);
        if (uSegmented > 0.5) lens = over(vec4(0.0, 0.0, 0.0, lensLine(f)), lens);
      }
    }
  }
  outColor = over(lens, base);
}
