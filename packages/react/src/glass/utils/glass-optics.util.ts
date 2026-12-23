import { isMotionValue } from "motion/react";
import type { MotionValue } from "motion/react";
import { GLASS_VARIANTS } from "@liquid-glass/core/constants/optics";
import { isOpticKey } from "@liquid-glass/core";
import type { IGlassOptics, TGlassVariant } from "@liquid-glass/core";
import type { TGlassOpticsInput } from "../interface";

function isOpticMotion<TValue>(
  value: TValue | MotionValue<TValue>,
): value is MotionValue<TValue> {
  return isMotionValue(value);
}

function readOptic<TValue>(value: TValue | MotionValue<TValue>): TValue {
  return isOpticMotion(value) ? value.get() : value;
}

function assignOptic<TKey extends keyof IGlassOptics>(
  out: IGlassOptics,
  input: TGlassOpticsInput,
  key: TKey,
) {
  const value:
    | IGlassOptics[TKey]
    | MotionValue<IGlassOptics[TKey]>
    | undefined = input[key];
  if (value !== undefined) {
    out[key] = readOptic(value);
  }
}

function resolveOptics(
  variant: TGlassVariant,
  input: TGlassOpticsInput | undefined,
): IGlassOptics {
  const out: IGlassOptics = { ...GLASS_VARIANTS[variant] };
  if (input) {
    for (const key of Object.keys(input)) {
      if (isOpticKey(key)) {
        assignOptic(out, input, key);
      }
    }
  }
  return out;
}

export { resolveOptics };
