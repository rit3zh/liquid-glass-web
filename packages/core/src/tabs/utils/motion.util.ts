import {
  TAB_MOTION_MAX_FRAME,
  TAB_MOTION_REFERENCE_FRAME,
  TAB_MOTION_SOFT_CLAMP_SLOPE,
} from "../../constants/tab-motion.const";
import { lerp } from "../../utils/math.util";
import type { IFlexSpec } from "../interface";

function lowPassAlpha(alphaPerFrame: number, seconds: number): number {
  const frames: number =
    Math.min(Math.max(seconds, 0), TAB_MOTION_MAX_FRAME) /
    TAB_MOTION_REFERENCE_FRAME;
  return 1 - Math.pow(1 - alphaPerFrame, frames);
}

function softClamp(value: number, lower: number, upper: number): number {
  const margin: number = (upper - lower) / 3;
  if (margin <= 0) {
    return Math.min(Math.max(value, lower), upper);
  }
  if (value > upper) {
    return (
      upper +
      margin *
        Math.tanh(((value - upper) / margin) * TAB_MOTION_SOFT_CLAMP_SLOPE)
    );
  }
  if (value < lower) {
    const floor: number = lower - margin;
    return (
      floor +
      margin *
        (Math.tanh(
          ((value - floor) / margin) * TAB_MOTION_SOFT_CLAMP_SLOPE -
            TAB_MOTION_SOFT_CLAMP_SLOPE,
        ) +
          1)
    );
  }
  return value;
}

function lowerBound(size: number, spec: IFlexSpec): number {
  return Math.max(spec.minScale, (size - spec.scalePoints) / size);
}

function upperBound(size: number, spec: IFlexSpec): number {
  return Math.min(spec.maxScale, (size + spec.scalePoints) / size);
}

function flex(
  acceleration: number,
  velocity: number,
  width: number,
  height: number,
  spec: IFlexSpec,
): [number, number, number] {
  if (acceleration === 0) {
    return [1, 1, 0];
  }
  const n: number = acceleration / spec.normalization;
  const widthLower: number = lowerBound(width, spec);
  const widthUpper: number = upperBound(width, spec);
  const stretch: number = softClamp(
    lerp(1, widthUpper, n),
    widthLower,
    widthUpper,
  );
  const heightLower: number = lowerBound(height, spec);
  const heightUpper: number = upperBound(height, spec);
  const squeeze: number = softClamp(
    lerp(1, heightLower, n),
    heightLower,
    heightUpper,
  );
  return [stretch, squeeze, (1 - stretch) * 0.5 * width * Math.sign(velocity)];
}

export { flex, lowPassAlpha };
