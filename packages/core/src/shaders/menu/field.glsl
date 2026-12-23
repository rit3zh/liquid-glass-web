#include "../shared/rounded-field.glsl"

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform vec2 uCornerRadii;
uniform float uSecondaryEnabled;
uniform vec2 uSecondaryCenter;
uniform vec2 uSecondaryHalfSize;
uniform vec2 uSecondaryRadii;
uniform float uSmoothing;
uniform sampler2D uField;
uniform float uFieldEnabled;
uniform vec2 uFieldScale;
uniform vec2 uFieldOffset;
uniform vec2 uFieldExtent;
uniform vec2 uFieldTexSize;

vec3 analyticField(vec2 point) {
  vec3 a = roundedField(point - uCenter, uHalfSize, uCornerRadii, 0.5);
  if (uSecondaryEnabled < 0.5) return a;
  vec3 b = roundedField(point - uSecondaryCenter, uSecondaryHalfSize, uSecondaryRadii, 0.5);
  float k = uSmoothing * clamp(0.5 - 0.5 * dot(a.yz, b.yz), 0.0, 1.0);
  if (k <= 0.000001) return a.x < b.x ? a : b;
  float h = clamp(0.5 + 0.5 * (a.x - b.x) / k, 0.0, 1.0);
  return vec3(mix(a.x, b.x, h) - k * h * (1.0 - h), mix(a.yz, b.yz, h));
}
vec3 fieldTap(vec2 pixel) {
  return texture(uField, pixel / uFieldTexSize).rgb;
}

vec3 smoothedField(vec2 pixel) {
  vec2 st = pixel - 0.5;
  vec2 base = floor(st);
  vec2 f = st - base;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = base + 0.5 + w1 / g0 - 1.0;
  vec2 h1 = base + 0.5 + w3 / g1 + 1.0;
  vec3 top = fieldTap(vec2(h0.x, h0.y)) * g0.x + fieldTap(vec2(h1.x, h0.y)) * g1.x;
  vec3 bottom = fieldTap(vec2(h0.x, h1.y)) * g0.x + fieldTap(vec2(h1.x, h1.y)) * g1.x;
  return top * g0.y + bottom * g1.y;
}
vec3 fieldAt(vec2 point) {
  if (uFieldEnabled > 0.5) {
    vec2 pixel = point * uFieldScale + uFieldOffset;
    if (pixel.x >= 1.5 && pixel.y >= 1.5 &&
      pixel.x <= uFieldExtent.x - 1.5 && pixel.y <= uFieldExtent.y - 1.5) {
      return smoothedField(pixel);
    }
  }
  return analyticField(point);
}
