#version 300 es
#include "../shared/prelude.glsl"
#include "./field.glsl"
#include "../shared/page.glsl"
#include "../shared/regular-glass.glsl"

uniform sampler2D uFrost;
uniform vec2 uFrostOrigin;
uniform vec2 uFrostScale;
uniform vec2 uFrostMax;
uniform float uLensHeight;
uniform float uLensAmount;
uniform float uDark;
uniform float uLarge;
uniform float uClear;
uniform float uSaturation;
uniform vec4 uTint;
uniform float uRim;
uniform float uSurfaceOpacity;
uniform vec4 uPress;
uniform float uPressLift;
uniform float uRimLift;
uniform float uTouch;

void main() {
  vec2 p = surfacePoint();
  vec3 field = fieldAt(p);
  float d = field.x;
  vec2 n = safeNormal(field.yz);

  float around = 0.0;
  if (d > -1.0) {
    around = regularShadow(d / uDensity, n.y, uDark, uLarge);
    float line = clamp(1.0 - max(d, 0.0) / (0.9 * uDensity), 0.0, 1.0);
    if (line > 0.0) {
      float y = dot(page(p + n * uDensity, 0.0), LUMA);
      float strength = 0.62 * mix(1.0 - 0.5 * smoothstep(0.5, 1.0, y), 1.0, uDark);
      around = 1.0 - (1.0 - around) * (1.0 - line * strength * max(facing(n.x), 0.3 * (1.0 - uDark)));
    }
  }
  float cover = clamp(0.5 - d, 0.0, 1.0);
  if (cover <= 0.0) {
    outColor = vec4(0.0, 0.0, 0.0, around * uSurfaceOpacity);
    return;
  }

  float depth = max(-d, 0.0);
  float lip = 0.6 * uDensity;
  float u = clamp(1.0 - (depth + lip) / (uLensHeight + lip), 0.0, 1.0);

  vec2 v = p - n * min(length(field.yz), 1.0) * uLensAmount * (1.0 - sqrt(max(1.0 - u * u, 0.0)));

  vec3 sharp = page(v, 0.0);
  vec3 frost = textureLod(uFrost, clamp((v - uFrostOrigin) * uFrostScale, vec2(0.0), uFrostMax), 0.0).rgb;
  vec3 wide = uClear > 0.0 ? mix(frost, page(v, 1.5 * uDensity), uClear) : frost;
  vec3 col = regularGlass(wide, sharp, uDark, uLarge);
  col = mix(vec3(dot(col, LUMA)), col, uSaturation);
  col = clamp(mix(col, uTint.rgb, uTint.a), 0.0, 1.0);

  vec2 away = p - uPress.xy;
  float pool = exp(-dot(away, away) / (2.0 * uPress.z * uPress.z));
  float rim = rimLight(depth / uDensity);
  col += rim * facing(n.y) * regularRim(col, uLarge) * uRim;
  col += uPressLift + pool * uPress.w + rim * uRimLift * (0.45 + 0.55 * pool);
  col += (1.0 - min(col, 1.0)) * uTouch * pool;

  outColor = vec4(clamp(col, 0.0, 1.0) * cover, cover + around * (1.0 - cover)) * uSurfaceOpacity;
}
