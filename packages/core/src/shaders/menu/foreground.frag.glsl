#version 300 es
#include "../shared/prelude.glsl"
#include "./field.glsl"

uniform float uWarp;
uniform float uLensHeight;
uniform float uLensAmount;

uniform sampler2D uRows;
uniform vec2 uRowsSize;
uniform vec4 uRowsMap;
uniform float uRowsAlpha;
uniform float uRowsBlur;

uniform vec4 uPlate;
uniform vec2 uPlateLight;
uniform float uPlateReach;
uniform vec4 uPlateInner;
uniform vec4 uPlateOuter;
uniform float uPlateSoft;

uniform sampler2D uTrigger;
uniform vec2 uTriggerSize;
uniform vec4 uTriggerMap;
uniform float uTriggerAlpha;
uniform float uTriggerBlur;
uniform float uTriggerInside;

float ign(vec2 v) {
  return fract(52.9829189 * fract(dot(v, vec2(0.06711056, 0.00583715))));
}
vec4 decal(sampler2D tex, vec2 uv, float lod) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return textureLod(tex, uv, lod);
}
vec4 layerAt(sampler2D tex, vec2 size, vec4 map, float sigma, vec2 q, float turn) {
  vec2 uv = (q - map.xy) / map.zw / size;
  float s = sigma / max(min(map.z, map.w), 0.0001);
  if (s < 0.35) return decal(tex, uv, 0.0);

  float lod = max(log2(s), 0.0);
  vec2 r = vec2(s) / size;
  vec4 sum = decal(tex, uv, lod);
  float total = 1.0;
  for (int i = 0; i < 12; i++) {
    float radius = sqrt((float(i) + 0.5) / 12.0) * 2.0;
    float angle = float(i) * 2.39996323 + turn;
    float w = exp(-0.5 * radius * radius);
    sum += decal(tex, uv + vec2(cos(angle), sin(angle)) * radius * r, lod) * w;
    total += w;
  }
  return sum / total;
}
vec4 plateAt(vec2 local) {
  if (uPlateInner.a <= 0.0 && uPlateOuter.a <= 0.0) return vec4(0.0);
  vec2 c = (uPlate.xy + uPlate.zw) * 0.5;
  vec2 halfSize = (uPlate.zw - uPlate.xy) * 0.5;
  float radius = min(halfSize.x, halfSize.y);
  vec2 q = abs(local - c) - halfSize + radius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float cover = clamp(0.5 - d / uPlateSoft, 0.0, 1.0);
  if (cover <= 0.0) return vec4(0.0);
  float g = clamp(length(local - uPlateLight) / max(uPlateReach, 0.0001), 0.0, 1.0);
  vec4 color = mix(uPlateInner, uPlateOuter, g);
  return vec4(color.rgb * color.a, color.a) * cover;
}
void main() {
  vec2 p = surfacePoint();
  vec2 q = p;
  float coverage = 1.0;
  if (uWarp > 0.5) {
    vec3 field = fieldAt(p);
    float inside = -field.x;
    float aa = max(abs(field.y) + abs(field.z), 0.0001);
    coverage = inside < -5.0 ? 0.0 : clamp(inside / aa + 0.5, 0.0, 1.0);
    float t = clamp(inside / max(uLensHeight, 0.0001), 0.0, 1.0);
    float profile = sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.0));
    float innerAA = clamp((uLensHeight - inside) / aa + 0.5, 0.0, 1.0);
    q = p + uLensAmount * field.yz * (1.0 - profile) * innerAA;
  }
  float turn = 6.2831853 * ign(gl_FragCoord.xy);
  vec4 onGlass = vec4(0.0);
  if (coverage > 0.0039215686) {
    if (uTriggerAlpha > 0.001 && uTriggerInside > 0.5) {
      onGlass = layerAt(uTrigger, uTriggerSize, uTriggerMap, uTriggerBlur, q, turn) * uTriggerAlpha;
    }
    if (uRowsAlpha > 0.001) {
      vec4 plate = plateAt((q - uRowsMap.xy) / uRowsMap.zw);
      vec4 rows = layerAt(uRows, uRowsSize, uRowsMap, uRowsBlur, q, turn + 1.7);
      vec4 front = (rows + plate * (1.0 - rows.a)) * uRowsAlpha;
      onGlass = front + onGlass * (1.0 - front.a);
    }
    onGlass *= coverage;
  }
  vec4 color = onGlass;
  if (uTriggerAlpha > 0.001 && uTriggerInside < 0.5) {
    vec4 trigger = layerAt(uTrigger, uTriggerSize, uTriggerMap, uTriggerBlur, p, turn) * uTriggerAlpha;
    color = trigger + color * (1.0 - trigger.a);
  }
  outColor = color;
}
