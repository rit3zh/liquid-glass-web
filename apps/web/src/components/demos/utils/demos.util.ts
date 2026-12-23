import { DEMOS_LENS_VARIANTS } from "@/constants/components/demos.const";
import type { TGlassVariant } from "@liquid-glass/core";
import type { TDemoMaterial } from "../interface";

function asMaterial(value: string): TDemoMaterial {
  return value === "regular" ? "regular" : "clear";
}

function asVariant(value: string): TGlassVariant {
  return (
    DEMOS_LENS_VARIANTS.find((v: TGlassVariant): boolean => v === value) ??
    "regular"
  );
}

export { asMaterial, asVariant };
