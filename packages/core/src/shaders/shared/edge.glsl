float gaussianTail(float value) {
  float x = clamp(value, -2.0, 2.0);
  float q = x * x;
  return (((0.00295448 * q - 0.03445430) * q + 0.168213) * q - 0.560546) * x + 0.5;
}
float highlightStrip(float depth, float height, float curvature, float aa) {
  float u = clamp(depth / max(height, 0.000001), 0.0, 1.0);
  float profile = mix(u < 1.0 ? 1.0 : 0.0, 1.0 - u, curvature);
  return profile * clamp(depth / aa + 0.5, 0.0, 1.0)
    * clamp((height - depth) / aa + 0.5, 0.0, 1.0);
}
float highlightAngular(float alignment, float threshold) {
  return clamp((alignment - threshold) / max(1.0 - threshold, 0.000001), 0.0, 1.0);
}
float highlightBias(float coverage, float bias) {
  return coverage / max(1.0 + bias * (1.0 - coverage), 0.000001);
}
float shapeCoverage(vec3 field) {
  float aa = max(abs(field.y) + abs(field.z), 0.0001);
  return clamp(0.5 - field.x / aa, 0.0, 1.0);
}
float edgeHighlight(float signedDistance, vec2 gradient, float height, float angle, float curvature) {
  float depth = -signedDistance;
  if (depth < -5.0) return 0.0;
  vec2 normal = normalize(gradient);
  float aa = max(abs(normal.x) + abs(normal.y), 0.0001);
  float alignment = dot(normal, vec2(sin(angle), -cos(angle)));
  float direct = highlightStrip(depth, height, curvature, aa);
  float diffuse = highlightStrip(depth, height * 8.0, 1.0, aa);
  float spread = cos(1.3962634015954636);
  float diffuseSpread = cos(1.3962634015954636 * 0.65);
  float key = direct * highlightAngular(alignment, spread);
  float fill = direct * highlightAngular(-alignment, spread);
  float diffuseKey = diffuse * highlightAngular(alignment, diffuseSpread);
  float diffuseFill = diffuse * highlightAngular(-alignment, diffuseSpread);
  return key + fill + highlightBias(diffuseKey, 11.333333333333334)
    + highlightBias(diffuseFill, 11.333333333333334);
}

const float EDGE_LIGHT = 0.45;
float softEdge(float signedDistance, vec2 gradient, float density) {
  return edgeHighlight(signedDistance, gradient, 2.0 * density, 0.0, 1.0) * EDGE_LIGHT;
}

vec3 sheen(vec3 c) {
  return mix(c, vec3(1.0), 0.35);
}
