#version 300 es
#include "../shared/prelude.glsl"
#include "../shared/rounded-field.glsl"
#include "../shared/edge.glsl"

uniform float uDensity;
uniform sampler2D uPage;
uniform vec4 uPageBox;
uniform float uPageTexels;
uniform float uPageMaxLod;

uniform vec4 uTrack;
uniform vec4 uTrackColor;
uniform float uFillEnd;
uniform vec4 uFillColor;

uniform sampler2D uMinimum;
uniform sampler2D uMaximum;
uniform vec4 uMinimumRect;
uniform vec4 uMaximumRect;

uniform vec2 uThumbCenter;
uniform vec2 uThumbHalf;
uniform float uLift;
uniform float uRest;
uniform float uBlur;
uniform float uBelowAmount;
uniform vec4 uRestColor;
uniform float uShadow;
uniform float uRingOpacity;
uniform float uKeyThreshold;
uniform float uOpacity;
uniform float uRimBlur;
uniform float uDispersion;
uniform float uLiftShadow;

vec4 over(vec4 source, vec4 destination) {
  return source + destination * (1.0 - source.a);
}
vec3 straight(vec4 c) {
  return c.rgb / max(c.a, 0.000001);
}

float capsule(vec2 p, float left, float right, float top, float bottom) {
  float r = (bottom - top) * 0.5;
  vec2 c = vec2(clamp(p.x, left + r, max(right - r, left + r)), (top + bottom) * 0.5);
  return length(p - c) - r;
}

vec4 track(vec2 p, float soft) {
  float aa = max(soft, 1.0);
  float d = capsule(p, uTrack.x, uTrack.z, uTrack.y, uTrack.w);
  float body = clamp(0.5 - d / aa, 0.0, 1.0);
  if (body <= 0.0) return vec4(0.0);
  float h = uTrack.w - uTrack.y;
  float left = uTrack.x;
  float end = uFillEnd;

  float a = capsule(p, left, max(end, left + h), uTrack.y, uTrack.w);
  float b = capsule(p, min(left, end - h), end, uTrack.y, uTrack.w);
  float fill = end > left ? clamp(0.5 - max(a, b) / aa, 0.0, 1.0) : 0.0;
  return over(uFillColor * fill, uTrackColor * body);
}
vec4 symbol(sampler2D t, vec4 rect, vec2 v, float sigma) {
  if (rect.z <= 0.0) return vec4(0.0);
  vec2 uv = (v - rect.xy) / (2.0 * rect.zw) + 0.5;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return textureLod(t, uv, sigma > 1.0 ? log2(sigma) : 0.0);
}

vec4 controls(vec2 v, float sigma) {
  vec4 ends = over(symbol(uMinimum, uMinimumRect, v, sigma), symbol(uMaximum, uMaximumRect, v, sigma));
  return over(ends, track(v, sigma * 2.0));
}
vec4 page(vec2 v, float sigma) {
  vec2 uv = (v / uDensity - uPageBox.xy) / uPageBox.zw;
  float lod = sigma > 0.0 ? clamp(log2(sigma * 2.0 * uPageTexels), 0.0, uPageMaxLod) : 0.0;
  return textureLod(uPage, uv, lod);
}

vec4 natural(vec2 v, float sigma) {
  return over(controls(v, sigma), page(v, sigma));
}

vec3 thumbField(vec2 v) {
  return roundedField(v - uThumbCenter, uThumbHalf, vec2(min(uThumbHalf.x, uThumbHalf.y)), 0.0);
}
float glassDisplacement(float signedDistance, float inverseHeight, float signedAmount) {
  float u = clamp(-signedDistance * inverseHeight, 0.0, 1.0);
  return signedAmount * (1.0 - clamp(sqrt(u * (2.0 - u)), 0.0, 1.0));
}

vec4 displacementMap(vec3 f, float height) {
  float depth = -f.x;
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float coverage = depth < -5.0 ? 0.0 : clamp(depth / aa + 0.5, 0.0, 1.0);
  float u = clamp(depth / height, 0.0, 1.0);
  float profile = sqrt(1.0 - (1.0 - u) * (1.0 - u));
  float edge = clamp((f.x + height) / aa + 0.5, 0.0, 1.0);
  return vec4(f.yz * (1.0 - profile) * edge, coverage, 1.0);
}

vec4 below(vec2 p, vec3 f, float sigma) {
  vec4 raw = natural(p, sigma);
  vec4 seen = raw;
  if (uBlur > 0.0 || uBelowAmount != 0.0) {
    vec2 q = p;
    float mask = 1.0;
    if (uBelowAmount != 0.0) {
      vec4 map = displacementMap(f, 36.0 * uDensity);
      q = p + map.rg * uBelowAmount;
      mask = map.b;
    }
    seen = over(natural(q, max(uBlur, sigma)) * mask * uLift, raw);
  }
  return over(uRestColor * uRest * shapeCoverage(f), seen);
}

vec3 face(vec3 c) {
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(c, c + 0.1 * (1.0 - y), uLift);
}
vec4 completion(vec4 covered, vec3 original, float keyFill) {
  if (keyFill <= 0.000001) return covered;
  float alpha = covered.a;
  vec3 color = covered.rgb;
  if (alpha < 1.0) color += (1.0 - alpha) * mix(original, min(face(original), original), keyFill);
  color *= 1.0 - 0.3 * keyFill * (3.0 - 2.0 * color);
  float extended = alpha + (1.0 - alpha) * keyFill;
  if (alpha < 1.0) color -= (1.0 - extended) * original;
  return vec4(color, extended);
}
vec4 identityCapture(vec4 filtered, vec4 captured) {
  if (captured.a >= 1.0 || uLift >= 1.0) return filtered;
  float alpha = filtered.a * uLift;
  return vec4(filtered.rgb - straight(captured) * (filtered.a - alpha), alpha);
}
vec4 vibrant(float mask, vec4 backdrop) {
  return vec4(sheen(straight(backdrop)), 1.0) * mask;
}
vec4 lifted(vec2 p, vec3 f) {
  float d = uDensity;
  float height = uThumbHalf.y * 2.0;
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float coverage = shapeCoverage(f);
  float strip = highlightStrip(-(f.x - (2.0 / 3.0) * d), d, 0.75, aa);
  float key = strip * (highlightAngular(f.y, uKeyThreshold) + highlightAngular(-f.y, uKeyThreshold)) * uLift;
  float shifted = thumbField(p - vec2(0.0, 8.0 * d)).x;
  float ring = clamp(gaussianTail(shifted / (3.0 * d) * 0.7071067811865476)
    - gaussianTail((shifted + 4.0 * d) / (3.0 * d) * 0.7071067811865476), 0.0, 1.0) * uRingOpacity;
  vec4 original = below(p, f, 0.0);
  vec4 background = vec4(0.0);
  if (coverage > 0.0 || key > 0.000001 || ring > 0.000001) {
    float inner = 0.28 * height * uLift;
    float amount = -0.5 * height * uLift;
    float displacement = glassDisplacement(f.x, 1.0 / max(inner, 0.000001), amount);
    vec2 point = p + f.yz * displacement;
    vec4 sampled = original;
    if (point != p) {
      float rim = clamp(displacement / amount, 0.0, 1.0);
      float sigma = uRimBlur * rim;
      vec2 shift = f.yz * displacement * uDispersion * rim;
      sampled = below(point, thumbField(point), sigma);
      if (uDispersion > 0.0 && rim > 0.01) {
        vec2 outer = point + shift;
        vec2 within = point - shift;
        vec4 red = below(outer, thumbField(outer), sigma);
        vec4 blue = below(within, thumbField(within), sigma);
        sampled = vec4(red.r, sampled.g, blue.b, (red.a + sampled.a + blue.a) / 3.0);
      }
    }
    vec4 covered = vec4(face(straight(sampled)), 1.0) * coverage;
    covered.rgb *= 1.0 - ring;
    covered.a = covered.a * (1.0 - ring) + ring;
    background = identityCapture(completion(covered, straight(original), key), original);
  }
  vec4 actual = over(background, original);
  float alpha = max(background.a, coverage);
  vec4 result = actual * alpha;
  float mask = softEdge(f.x, f.yz, d) * uLift;
  if (mask > 0.0) result = over(vibrant(mask, actual), result);
  return result;
}

void main() {
  vec2 p = surfacePoint();
  vec4 color = controls(p, 0.0);
  vec3 f = thumbField(p);
  if (uShadow > 0.0) {
    float s = thumbField(p - vec2(0.0, uDensity)).x;
    color = over(vec4(0.0, 0.0, 0.0, gaussianTail(s / (5.0 * uDensity)) * uShadow), color);
  }
  if (uLiftShadow > 0.0) {
    float s = thumbField(p - vec2(0.0, 3.0 * uDensity)).x;
    color = over(vec4(0.0, 0.0, 0.0, gaussianTail(s / (9.0 * uDensity)) * uLiftShadow), color);
  }
  if (f.x < 12.0 * uDensity) {
    vec4 thumb = uLift <= 0.0 ? uRestColor * shapeCoverage(f) : lifted(p, f);
    color = over(thumb, color);
  }
  outColor = color * uOpacity;
}
