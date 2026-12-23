#version 300 es
#include "../shared/prelude.glsl"
#include "../shared/rounded-field.glsl"
#include "../shared/page.glsl"
#include "../shared/regular-glass.glsl"

uniform sampler2D uFrost;
uniform vec2 uFrostOrigin;
uniform vec2 uFrostScale;
uniform vec2 uFrostMax;
uniform float uFrostEnabled;

uniform int uCount;
uniform float uSpacing;
uniform vec4 uShape[MAX_SHAPES];
uniform vec2 uRadius[MAX_SHAPES];
uniform vec4 uTint[MAX_SHAPES];
uniform vec4 uOptic[MAX_SHAPES];
uniform vec4 uLook[MAX_SHAPES];
uniform vec3 uLight[MAX_SHAPES];

struct Glass {
  vec3 f;
  vec4 tint;
  vec4 optic;
  vec4 look;
  float light;
};

vec3 shapeAt(int i, vec2 p) {
  vec4 s = uShape[i];
  return roundedField(p - s.xy, s.zw, min(uRadius[i], s.zw), 0.0);
}
float lightAt(int i, vec2 p) {
  vec3 l = uLight[i];
  if (l.z <= 0.0) return 0.0;
  vec2 v = (p - l.xy) / (80.0 * uDensity);
  return l.z * exp(-0.5 * dot(v, v));
}

vec4 mixTint(vec4 a, vec4 b, float h) {
  float alpha = mix(a.a, b.a, h);
  return alpha > 0.0001 ? vec4(mix(a.rgb * a.a, b.rgb * b.a, h) / alpha, alpha) : vec4(0.0);
}

Glass field(vec2 p) {
  Glass g = Glass(shapeAt(0, p), uTint[0], uOptic[0], uLook[0], lightAt(0, p));
  for (int i = 1; i < MAX_SHAPES; i++) {
    if (i >= uCount) break;
    vec4 s = uShape[i];

    vec2 outside = max(abs(p - s.xy) - s.zw, 0.0);
    if (length(outside) > g.f.x + uSpacing) continue;
    vec3 b = shapeAt(i, p);
    float k = uSpacing * clamp(0.5 - 0.5 * dot(safeNormal(g.f.yz), safeNormal(b.yz)), 0.0, 1.0);
    if (k <= 0.0001) {
      if (b.x < g.f.x) g = Glass(b, uTint[i], uOptic[i], uLook[i], lightAt(i, p));
      continue;
    }
    float h = clamp(0.5 + 0.5 * (g.f.x - b.x) / k, 0.0, 1.0);
    g.f = vec3(mix(g.f.x, b.x, h) - k * h * (1.0 - h), mix(g.f.yz, b.yz, h));
    g.tint = mixTint(g.tint, uTint[i], h);
    g.optic = mix(g.optic, uOptic[i], h);
    g.look = mix(g.look, uLook[i], h);
    g.light = mix(g.light, lightAt(i, p), h);
  }
  return g;
}

vec3 frosted(vec2 v) {
  vec2 uv = clamp((v - uFrostOrigin) * uFrostScale, vec2(0.0), uFrostMax);
  return textureLod(uFrost, uv, 0.0).rgb;
}

vec3 clearGlass(vec3 c) {
  float y = dot(c, LUMA);
  return 0.1255 + 0.953 * (y + (c - y) * 1.115);
}
void main() {
  vec2 p = surfacePoint();
  Glass g = field(p);
  float d = g.f.x;
  vec2 n = safeNormal(g.f.yz);
  float regular = g.look.x;
  float dark = g.look.y;
  float large = g.look.z;
  float presence = g.look.w;

  float around = 0.0;
  if (d > -1.0) {
    around = regular * regularShadow(d / uDensity, n.y, dark, large);
    float line = clamp(1.0 - max(d, 0.0) / (0.9 * uDensity), 0.0, 1.0);
    if (line > 0.0) {
      float y = dot(page(p + n * uDensity, 0.0), LUMA);
      float strength = 0.62 * mix(1.0 - 0.5 * smoothstep(0.5, 1.0, y), 1.0, regular * dark);
      float side = max(facing(n.x), 0.3 * regular * (1.0 - dark));
      around = 1.0 - (1.0 - around) * (1.0 - line * strength * side);
    }
    around *= presence;
  }
  float cover = clamp(0.5 - d, 0.0, 1.0) * presence;
  if (cover <= 0.0) {
    outColor = vec4(0.0, 0.0, 0.0, around);
    return;
  }

  float depth = max(-d, 0.0);

  float lip = 0.6 * uDensity;
  float u = clamp(1.0 - (depth + lip) / (g.optic.x + lip), 0.0, 1.0);

  float facingOut = min(length(g.f.yz), 1.0);
  vec2 v = p - n * facingOut * g.optic.y * presence * (1.0 - sqrt(max(1.0 - u * u, 0.0)));

  vec3 sharp = page(v, g.optic.z);
  vec3 wide = uFrostEnabled > 0.5 ? frosted(v) : sharp;
  float frost = uFrostEnabled > 0.5 ? g.optic.w : 0.0;
  vec3 seen = mix(sharp, wide, frost * (1.0 - regular));
  vec3 col = mix(clearGlass(seen), regularGlass(mix(sharp, wide, frost), sharp, dark, large), regular);

  if (g.tint.a > 0.0) {
    float y = dot(mix(seen, wide, regular * mix(0.65, 1.0, large)), LUMA);

    vec3 onClear = g.tint.rgb * (0.62 + 0.38 * y);
    onClear = max(mix(vec3(dot(onClear, LUMA)), onClear, 1.17 - 0.17 * y), 0.0);
    vec3 onRegular = mix(g.tint.rgb * (0.79 + 0.21 * y),
      mix(g.tint.rgb, vec3(0.97), 0.127 * y * (1.0 - 0.4 * large)), dark);
    col = mix(col, mix(onClear, onRegular, regular), g.tint.a);
  }
  col = clamp(col, 0.0, 1.0);

  float rim = rimLight(depth / uDensity);
  vec3 gain = mix(1.0 + 1.1 * (col - 0.1255),
    regularRim(col, large), regular);
  col += rim * facing(n.y) * gain;

  col += (1.0 - min(col, 1.0)) * min(g.light, 1.0);

  outColor = vec4(clamp(col, 0.0, 1.0) * cover, cover + around * (1.0 - cover));
}
