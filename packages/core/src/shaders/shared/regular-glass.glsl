const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

vec3 regularGlass(vec3 wide, vec3 sharp, float dark, float large) {
  float y = dot(wide, LUMA);
  vec3 chroma = wide - y;
  vec3 detail = sharp - wide;
  vec3 up = max(detail, 0.0);
  vec3 down = max(-detail, 0.0);
  vec3 onLight = mix(0.5216 + 0.484 * y, 0.5333 + (0.5725 - 0.11 * y) * y, large)
    + 0.95 * chroma + (0.263 * up - 0.045 * down) * (1.0 - large);
  vec3 onDark = mix(0.1255 + (0.961 - 0.361 * y) * y, 0.1255 + (0.969 - 0.62 * y) * y, large)
    + mix(1.07, 1.0, large) * chroma
    + (max(0.325 - 0.36 * y, 0.0) * up - max(0.51 - 0.36 * y, 0.0) * down) * (1.0 - large);
  return mix(onLight, onDark, dark);
}

float facing(float n) {
  return clamp((abs(n) - 0.5) * 2.0, 0.0, 1.0);
}

float rimLight(float inside) {
  return 0.32 * max(1.0 - inside / 1.15, 0.0) + 0.13 * exp(-0.5 * inside);
}
vec3 regularRim(vec3 col, float large) {
  return 0.59 * mix(1.0, 1.12, large) * (1.0 - 0.55 * (col - 0.1255));
}

float regularShadow(float d, float normalY, float dark, float large) {
  return mix(0.012, mix(0.11, 0.175, dark), large) / (1.0 + exp(0.1 * (d - 8.0 * normalY)));
}
