uniform float uDensity;
uniform sampler2D uPage;
uniform vec4 uPageBox;
uniform float uPageTexels;
uniform float uPageMaxLod;

vec3 page(vec2 v, float sigma) {
  vec2 uv = (v / uDensity - uPageBox.xy) / uPageBox.zw;
  if (sigma < 0.4) return textureLod(uPage, uv, 0.0).rgb;
  float lod = clamp(log2(sigma * uPageTexels), 0.0, uPageMaxLod);
  vec2 r = 1.35 * sigma / uDensity / uPageBox.zw;
  vec3 sum = textureLod(uPage, uv, lod).rgb * 0.36;
  sum += (textureLod(uPage, uv + vec2(r.x, 0.0), lod).rgb +
    textureLod(uPage, uv - vec2(r.x, 0.0), lod).rgb +
    textureLod(uPage, uv + vec2(0.0, r.y), lod).rgb +
    textureLod(uPage, uv - vec2(0.0, r.y), lod).rgb) * 0.12;
  sum += (textureLod(uPage, uv + r, lod).rgb + textureLod(uPage, uv - r, lod).rgb +
    textureLod(uPage, uv + vec2(r.x, -r.y), lod).rgb +
    textureLod(uPage, uv + vec2(-r.x, r.y), lod).rgb) * 0.04;
  return sum;
}
