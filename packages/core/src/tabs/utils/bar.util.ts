import { clamp } from "../../utils/math.util";

function tabWidth(
  width: number,
  count: number,
  contentInset: number = 4,
): number {
  const content: number = width - 2 * contentInset;
  if (count <= 1) {
    return content;
  }
  const inset: number = count <= 4 ? 24 : 15;
  const available: number = width - 2 * inset;
  if ((available - count * 54) / (count - 1) < 14) {
    return Math.min((width - 28) / count + 20, content);
  }
  const outset: number = inset - 4;
  const allocation: number = Math.max(
    Math.min(54, (available - 2 * (count - 1)) / count),
    available / count - outset,
  );
  return Math.min(allocation + 2 * outset, content);
}

function bx(t: number): number {
  return 3 * (1 - t) * t * t * 0.58 + t * t * t;
}

function dbx(t: number): number {
  return 3.48 * t - 2.22 * t * t;
}

function easeOut(x: number): number {
  if (x <= 0) {
    return 0;
  }
  if (x >= 1) {
    return 1;
  }
  let t: number = x;
  for (let i: number = 0; i < 6; i++) {
    const d: number = dbx(t);
    if (Math.abs(d) < 1e-6) {
      break;
    }
    t = clamp(t - (bx(t) - x) / d, 0, 1);
  }
  return 3 * (1 - t) * t * t + t * t * t;
}

export { easeOut, tabWidth };
