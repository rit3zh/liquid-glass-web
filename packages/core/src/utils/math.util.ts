function radiusToSigma<T extends number>(radius: T) {
  return radius > 0 ? 0.57735 * radius + 0.5 : 0;
}

function clamp<T extends number>(value: T, min: number, max: number) {
  return value < min ? min : value > max ? max : value;
}

function clamp01<T extends number>(value: T) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function ramp<T extends number>(value: T, from: number, to: number) {
  return Math.min(Math.max((value - from) / (to - from), 0), 1);
}

function touchLight(width: number, height: number) {
  const control: number =
    0.17 + (0.42 - 0.17) * (1 - ramp(Math.max(width, height), 80, 120));
  return control + (0.08 - control) * ramp(Math.min(width, height), 80, 160);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export { clamp, clamp01, lerp, radiusToSigma, ramp, touchLight };
