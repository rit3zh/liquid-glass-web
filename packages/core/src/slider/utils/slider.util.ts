import { SLIDER_RUBBER_BAND } from "../../constants/slider.const";
import { clamp } from "../../utils/math.util";

function rubberBand(excess: number, extent: number): number {
  if (excess === 0 || extent <= 0) {
    return 0;
  }
  return (
    Math.sign(excess) *
    extent *
    (1 - 1 / ((Math.abs(excess) / extent) * SLIDER_RUBBER_BAND + 1))
  );
}

function bezier(x1: number, x2: number, x: number): number {
  let t: number = x;
  for (let i: number = 0; i < 8; i++) {
    const bx: number =
      3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    const dx: number =
      3 * (1 - t) * (1 - t) * x1 +
      6 * (1 - t) * t * (x2 - x1) +
      3 * t * t * (1 - x2);
    if (Math.abs(dx) < 1e-6) {
      break;
    }
    t = clamp(t - (bx - x) / dx, 0, 1);
  }
  return 3 * (1 - t) * t * t + t * t * t;
}

function symbolScale(seconds: number): number {
  const frame: number = seconds * 60;
  if (frame <= 0 || frame >= 42) {
    return 1;
  }
  if (frame < 13) {
    return 1 + 0.25 * bezier(0.55, 0.67, frame / 13);
  }
  if (frame < 26) {
    return 1.25 - 0.341 * bezier(0.45, 0.67, (frame - 13) / 13);
  }
  return 0.909 + 0.091 * bezier(0.25, 0.55, (frame - 26) / 16);
}

function thumbCenterAt(
  progress: number,
  width: number,
  halfWidth: number,
  lift: number,
): number {
  const inset: number = Math.min(
    halfWidth * (1 - 0.44 * clamp(lift, 0, 1)),
    width / 2,
  );
  return clamp(progress * width, inset, width - inset);
}

export { rubberBand, symbolScale, thumbCenterAt };
