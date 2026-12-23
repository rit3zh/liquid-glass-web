import { DEMOS_LENS_VARIANTS } from "@/constants/components/demos.const";

function asMaterial(value: string) {
  return value === "regular" ? "regular" : "clear";
}

function asVariant(value: string) {
  return DEMOS_LENS_VARIANTS.find((v) => v === value) ?? "regular";
}

export { asMaterial, asVariant };
