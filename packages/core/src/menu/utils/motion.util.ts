import { clamp } from "../../utils/math.util";

function boundedCenter(
  value: number,
  start: number,
  end: number,
  inset: number,
): number {
  const minimum: number = start + inset;
  const maximum: number = end - inset;
  return minimum <= maximum
    ? clamp(value, minimum, maximum)
    : start + (end - start) / 2;
}

export { boundedCenter };
