#version 300 es
precision highp float;

#define BLUR_TAPS 16

uniform sampler2D uTex;
uniform vec4 uTexBox;
uniform vec2 uTexSize;
uniform float uMaxLod;

uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uDpr;

uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uReach;
uniform float uPower;

uniform int uModel;

uniform vec4 uRefract;
uniform float uRefractPower;
uniform float uDispersion;
uniform vec4 uGlow;
uniform float uGlowAngle;

uniform float uZoom;
uniform float uEdge;
uniform float uFalloff;
uniform float uFringe;
uniform vec4 uTint;
uniform float uLight;

uniform float uBlur;
uniform float uNoise;
uniform float uSaturation;

uniform float uShadow;
uniform float uShadowBlur;
uniform float uShadowY;

out vec4 outColor;

const float M_E = 2.718281828459045;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

float erf(float x) {
  float a = abs(x);
  float t = 1.0 / (1.0 + 0.3275911 * a);
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);
  return sign(x) * y;
}

float shape(vec2 p) {
  vec2 q = abs(p - uCenter) - uHalf + vec2(uReach);
  vec2 o = max(q, 0.0);
  float far = uPower == 2.0 ? length(o) : pow(pow(o.x, uPower) + pow(o.y, uPower), 1.0 / uPower);
  return min(max(q.x, q.y), 0.0) + far - uReach;
}

float shapeGrad(vec2 p, out vec2 g) {
  vec2 rel = p - uCenter;
  vec2 side = vec2(rel.x < 0.0 ? -1.0 : 1.0, rel.y < 0.0 ? -1.0 : 1.0);
  vec2 q = abs(rel) - uHalf + vec2(uReach);
  vec2 o = max(q, 0.0);
  if (o.x + o.y > 0.0) {
    float far;
    if (uPower == 2.0) {
      far = length(o);
      g = o / far;
    } else {
      far = pow(pow(o.x, uPower) + pow(o.y, uPower), 1.0 / uPower);
      g = pow(o / far, vec2(uPower - 1.0));
    }
    g *= side;
    return far - uReach;
  }
  g = q.x > q.y ? vec2(side.x, 0.0) : vec2(0.0, side.y);
  return max(q.x, q.y) - uReach;
}

float f(float x) {
  return 1.0 - uRefract.y * pow(uRefract.z * M_E, -uRefract.w * x - uRefract.x);
}

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

float ign(vec2 v) {
  return fract(52.9829189 * fract(dot(v, vec2(0.06711056, 0.00583715))));
}

vec3 frosted(vec2 p, float sigma, float turn) {
  vec2 uv = (p - uTexBox.xy) / uTexBox.zw;
  if (sigma < 0.3) {
    return textureLod(uTex, uv, 0.0).rgb;
  }
  float texels = sigma * uTexSize.x / uTexBox.z;
  float lod = clamp(log2(max(texels * 0.75, 1.0)), 0.0, uMaxLod);
  vec2 r = vec2(sigma) / uTexBox.zw;
  vec3 sum = textureLod(uTex, uv, lod).rgb;
  float total = 1.0;
  for (int i = 0; i < BLUR_TAPS; i++) {
    float radius = sqrt((float(i) + 0.5) / float(BLUR_TAPS)) * 2.0;
    float angle = float(i) * 2.39996323 + turn;
    float w = exp(-0.5 * radius * radius);
    sum += textureLod(uTex, uv + vec2(cos(angle), sin(angle)) * radius * r, lod).rgb * w;
    total += w;
  }
  return sum / total;
}

vec3 radial(vec2 p, float inside, float px, float turn) {
  float x = inside / min(uHalf.x, uHalf.y);
  vec2 rel = p - uCenter;
  float k = pow(max(f(x), 0.0), uRefractPower);
  vec3 col;
  float split = uDispersion * (1.0 - k);
  if (split * length(rel) > 0.3 * px) {
    col.r = frosted(uCenter + rel * (k + split), uBlur, turn).r;
    col.g = frosted(uCenter + rel * k, uBlur, turn + 2.0944).g;
    col.b = frosted(uCenter + rel * (k - split), uBlur, turn + 4.1888).b;
  } else {
    col = frosted(uCenter + rel * k, uBlur, turn);
  }
  col = mix(vec3(dot(col, LUMA)), col, uSaturation);
  col += vec3(rand(gl_FragCoord.xy * 1e-3) - 0.5) * uNoise;
  float angle = atan(-rel.y / uHalf.y, rel.x / uHalf.x);
  col *= sin(angle - uGlowAngle) * uGlow.x * smoothstep(uGlow.z, uGlow.w, x) + 1.0 + uGlow.y;
  return col;
}

vec3 edge(vec2 p, float inside, vec2 n, float steep, float px, float turn) {
  float strength = min(steep * 1.13, 1.0);
  float depth = min(uEdge, 0.9 * min(uHalf.x, uHalf.y));
  float pull = depth * exp(-inside / max(uFalloff, 1e-3)) * strength;

  vec2 middle = uCenter + (p - uCenter) / uZoom;
  vec2 under = middle - n * pull;

  vec3 col;
  if (uFringe * pull > 0.25 * px) {
    float between = 1.0 - smoothstep(1.0, 2.0, uBlur);
    vec3 total = vec3(0.0);
    col = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float share = i == 0 || i == 6 || i == 3 ? 1.0 : between;
      if (share <= 0.0) {
        continue;
      }
      float tone = float(i) / 6.0 * 2.0 - 1.0;
      vec3 weight = vec3(max(-tone, 0.0), 1.0 - abs(tone), max(tone, 0.0)) * share;
      col += frosted(under - n * pull * uFringe * tone, uBlur, turn + float(i) * 0.8975979) * weight;
      total += weight;
    }
    col /= total;
  } else {
    col = frosted(under, uBlur, turn);
  }

  col = mix(vec3(dot(col, LUMA)), col, uSaturation);
  col = mix(col, uTint.rgb, uTint.a);
  col += vec3(rand(gl_FragCoord.xy * 1e-3) - 0.5) * uNoise;

  float toward = dot(n, vec2(-0.70710678));
  float lit = 0.3 + 0.7 * pow(abs(toward), 4.0) * (toward > 0.0 ? 1.0 : 0.7);
  float hair = exp(-inside / 0.5);
  float brightest = max(col.r, max(col.g, col.b));
  vec3 hue = mix(vec3(1.0), col / max(brightest, 1e-3), smoothstep(0.03, 0.15, brightest));
  vec3 light = mix(vec3(1.0), hue, 0.6);
  col += (hair * 0.6 + exp(-inside / 3.0) * 0.07) * light * lit * uLight * strength;
  return col;
}

void main() {
  vec2 local = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uOrigin + local / uDpr;
  float px = 1.0 / uDpr;

  vec2 g;
  float d = shapeGrad(p, g);

  float shadow = 0.0;
  if (uShadow > 0.0) {
    float ds = shape(p - vec2(0.0, uShadowY));
    float sigma = max(uShadowBlur * 0.5, 0.5 * px);
    shadow = uShadow * 0.5 * (1.0 - erf(ds / (sigma * 1.41421356)));
  }
  if (d > 1.5 * px) {
    outColor = vec4(0.0, 0.0, 0.0, shadow);
    return;
  }

  float steep = length(g);
  vec2 n = g / max(steep, 1e-5);
  float dist = d / max(steep, 0.05);
  float cover = 1.0 - smoothstep(-0.75, 0.75, dist * uDpr);
  float inside = max(-dist, 0.0);

  float turn = 6.2831853 * ign(gl_FragCoord.xy);
  vec3 col = uModel == 1 ? edge(p, inside, n, steep, px, turn) : radial(p, inside, px, turn);

  col = clamp(col, 0.0, 1.0);
  outColor = vec4(col * cover, cover + (1.0 - cover) * shadow);
}
