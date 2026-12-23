function radiusToSigma(radius: number): number {
  return radius > 0 ? 0.57735 * radius + 0.5 : 0;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function ramp(value: number, from: number, to: number): number {
  return Math.min(Math.max((value - from) / (to - from), 0), 1);
}

function touchLight(width: number, height: number): number {
  const control: number =
    0.17 + (0.42 - 0.17) * (1 - ramp(Math.max(width, height), 80, 120));
  return control + (0.08 - control) * ramp(Math.min(width, height), 80, 160);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export { clamp, clamp01, lerp, radiusToSigma, ramp, touchLight };
