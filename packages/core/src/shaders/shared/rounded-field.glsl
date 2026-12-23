vec2 safeNormal(vec2 v) {
  return v / max(length(v), 0.000001);
}
vec3 roundedField(vec2 point, vec2 halfExtent, vec2 radii, float normalMix) {
  if (min(abs(radii.x), abs(radii.y)) <= 0.000001) {
    vec2 edge = abs(point) - halfExtent;
    vec2 signs = vec2(point.x < 0.0 ? -1.0 : 1.0, point.y < 0.0 ? -1.0 : 1.0);
    vec2 normal = signs * (edge.x > edge.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
    vec2 oval = safeNormal(vec2(point.x, point.y * halfExtent.x / max(halfExtent.y, 0.000001)));
    return vec3(max(edge.x, edge.y), safeNormal(mix(normal, oval, normalMix)));
  }
  vec2 r = max(abs(radii), vec2(0.001));
  float radius = min(r.x, r.y);
  vec2 inverseAxis = radius / r;
  vec2 local = point * inverseAxis;
  vec2 extent = halfExtent * inverseAxis;
  float expandedRadius = radius * 1.5286649465560913;
  vec2 curvature = clamp(2.8915570351735034 -
    1.4457785175867517 * (extent * 2.0) / expandedRadius, 0.0, 1.0);
  float baseRadius = mix(expandedRadius, radius, max(curvature.x, curvature.y));
  vec2 edge = abs(local) - extent;
  vec2 circle = edge + baseRadius;
  float interior = min(max(circle.x, circle.y), 0.0);
  vec2 z = max((edge + expandedRadius) / expandedRadius, 0.0);
  float largest = max(z.x, z.y);
  float t = largest > 0.0 ? clamp(min(z.x, z.y) / largest, 0.0, 1.0) : 0.0;
  float d = length(z);
  float polynomial = ((((-0.926054 * t + 3.15601) * t - 3.64122) * t +
    1.26803) * t + 0.268531) * t * t;
  float plain = d + 1.0 - 1.0 / (1.0 - polynomial * clamp(d, 0.0, 1.0));
  float alternate = 0.3458344340324402 +
    0.6541655659675598 * length(max(1.5286649465560913 * z - 0.528665, 0.0));
  float weight = clamp((z.y > z.x ? 1.0 : -1.0) * (t - 1.0) + 0.5, 0.0, 1.0);
  float corrected = mix(mix(plain, alternate, curvature.x), mix(plain, alternate, curvature.y), weight);
  float dist = interior + expandedRadius * (corrected - 1.0);
  vec2 positiveNormal = safeNormal(max(circle, 0.0));
  if (positiveNormal.x + positiveNormal.y <= 0.0)
    positiveNormal = circle.x > circle.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 normal = positiveNormal * vec2(local.x < 0.0 ? -1.0 : 1.0, local.y < 0.0 ? -1.0 : 1.0);
  vec2 oval = safeNormal(vec2(local.x, local.y * extent.x / max(extent.y, 0.000001)));
  normal = safeNormal(mix(normal, oval, normalMix));
  return vec3(dist, normal * inverseAxis);
}
