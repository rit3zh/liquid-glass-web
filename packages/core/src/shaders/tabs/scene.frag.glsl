#version 300 es
#include "./common.glsl"

vec4 below(vec2 p, vec3 f, vec4 original) {
  vec4 map = displacementMap(f, 36.0 * uDensity);
  vec4 warped = natural(p + map.rg * uBelowAmount) * map.b;
  vec4 seen = over(warped * uMaterialOpacity, original);
  if (uRest <= 0.0) return seen;
  float coverage = shapeCoverage(f);
  return over(idleBody(p) * uRest * coverage, seen);
}
vec4 completion(vec4 covered, vec3 original, float keyFill, float colorBias) {
  if (keyFill <= 0.000001) return covered;
  float alpha = covered.a;
  vec3 color = covered.rgb;
  if (alpha < 1.0) {
    color += (1.0 - alpha) * original;
  }
  color *= 1.0 + colorBias * keyFill * (3.0 - 2.0 * color);
  float extended = alpha + (1.0 - alpha) * keyFill;
  if (alpha < 1.0) color -= (1.0 - extended) * original;
  return vec4(color, extended);
}

vec4 identityCapture(vec4 filtered, vec4 captured) {
  if (captured.a >= 1.0 || uMaterialOpacity >= 1.0) return filtered;
  float alpha = filtered.a * uMaterialOpacity;
  return vec4(filtered.rgb - straight(captured) * (filtered.a - alpha), alpha);
}
vec4 background(vec2 p, vec3 f, vec4 original) {
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float coverage = shapeCoverage(f);
  float d = uDensity;
  float strip = highlightStrip(-(f.x - (2.0 / 3.0) * d), d, 0.75, aa);
  float key = strip * (highlightAngular(f.y, uKeyThreshold) + highlightAngular(-f.y, uKeyThreshold)) * uMaterialOpacity;
  float shifted = lensField(p - vec2(0.0, 8.0 * d)).x;
  float ring = clamp(gaussianTail(shifted / (3.0 * d) * 0.7071067811865476)
    - gaussianTail((shifted + 4.0 * d) / (3.0 * d) * 0.7071067811865476), 0.0, 1.0) * uRingOpacity;
  if (coverage <= 0.0 && key <= 0.000001 && ring <= 0.000001) return vec4(0.0);
  float displacement = glassDisplacement(f.x, 1.0 / max(uInner.x, 0.000001), uInner.y);
  vec2 point = p + f.yz * displacement;
  vec4 sampled = original;
  if (point != p) sampled = below(point, lensField(point), natural(point));
  vec4 face = vec4(straight(sampled), 1.0);
  vec4 covered = mix(vec4(0.0), face, coverage);
  covered.rgb *= 1.0 - ring;
  covered.a = covered.a * (1.0 - ring) + ring;
  vec4 completed = completion(covered, straight(original), key, -0.3);
  return identityCapture(completed, original);
}
vec4 clearContent(vec2 p, vec3 f) {
  float coverage = shapeCoverage(f);
  float radius = 3.0 * uDensity * uLift;
  float inner = 0.0;
  if (radius > 0.0) {
    float d = lensField(p - vec2(0.0, 7.0 * uDensity * uLift)).x;
    inner = (1.0 - gaussianTail(d / radius)) * 0.06 * uMaterialOpacity * coverage;
  }
  vec4 map = displacementMap(f, 11.2 * uDensity);
  vec4 portal = uSegmented > 0.5 ? vec4(0.0) : lifted(p + map.rg * (-17.5 * uDensity * uLift)) * map.b;
  return over(vec4(0.0, 0.0, 0.0, inner), portal);
}
void main() {
  vec2 p = surfacePoint();
  vec3 f = lensField(p);
  vec4 raw = natural(p);
  vec4 original = below(p, f, raw);
  vec4 scene = over(background(p, f, original), original);
  vec4 map = displacementMap(f, max(uPortal.x, 0.000001));
  vec2 q = uPortal.y == 0.0 ? p : p + map.rg * uPortal.y;
  vec4 portal = clearContent(q, q == p ? f : lensField(q));
  if (uPortal.y != 0.0) portal *= mix(1.0, map.b, uMaterialOpacity);
  outColor = over(portal, scene);
}
