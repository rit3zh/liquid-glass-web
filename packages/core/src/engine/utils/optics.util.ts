import { GLASS_VARIANTS } from "../../constants/optics.const";
import type { IGlassOptics } from "../../interface";

function sameOptics(a: IGlassOptics, b: IGlassOptics): boolean {
  for (const key in a) {
    if (isOpticKey(key) && key !== "tint" && a[key] !== b[key]) {
      return false;
    }
  }
  return a.tint.every((c: number, i: number): boolean => c === b.tint[i]);
}

function sizeScale(
  optics: IGlassOptics,
  width: number,
  height: number,
): number {
  return optics.reference > 0 ? Math.min(width, height) / optics.reference : 1;
}

function marginOf(optics: IGlassOptics, scale: number = 1): number {
  if (optics.shadow <= 0) {
    return 2;
  }
  return Math.ceil(
    (optics.shadowBlur * 1.5 + Math.abs(optics.shadowOffset)) * scale + 2,
  );
}

function isOpticKey(key: string): key is keyof IGlassOptics {
  return key in GLASS_VARIANTS.regular;
}

export { isOpticKey, marginOf, sameOptics, sizeScale };
