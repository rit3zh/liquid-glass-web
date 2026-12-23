const ENGINE_UNIFORMS: ReadonlyArray<string> = [
  "uTex",
  "uTexBox",
  "uTexSize",
  "uMaxLod",
  "uRes",
  "uOrigin",
  "uDpr",
  "uCenter",
  "uHalf",
  "uReach",
  "uPower",
  "uRefract",
  "uRefractPower",
  "uDispersion",
  "uBlur",
  "uNoise",
  "uSaturation",
  "uGlow",
  "uGlowAngle",
  "uModel",
  "uZoom",
  "uEdge",
  "uFalloff",
  "uFringe",
  "uTint",
  "uLight",
  "uShadow",
  "uShadowBlur",
  "uShadowY",
];

const ENGINE_MAX_DPR = 2;
const ENGINE_LINGER = 600;
const ENGINE_KEY_SIZE = 14;
const ENGINE_WATCHDOG = 250;
const ENGINE_RESTORE_TIMEOUT = 1000;
const ENGINE_REPORT_INTERVAL = 5000;

export {
  ENGINE_KEY_SIZE,
  ENGINE_LINGER,
  ENGINE_MAX_DPR,
  ENGINE_REPORT_INTERVAL,
  ENGINE_RESTORE_TIMEOUT,
  ENGINE_UNIFORMS,
  ENGINE_WATCHDOG,
};
