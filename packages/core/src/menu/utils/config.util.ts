import { MENU_RENDERER_TINT_ALPHA } from "../../constants/menu-renderer.const";
import type {
  IMenuConfig,
  IMenuTriggerConfig,
  IResolvedMenuConfig,
  IResolvedTriggerConfig,
} from "../interface";

let probe: CanvasRenderingContext2D | null | undefined;

function parseColor(
  color: string | undefined,
): [number, number, number] | null {
  if (!color || typeof document === "undefined") {
    return null;
  }
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!probe) {
    return null;
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0]: ImageDataArray = probe.getImageData(
    0,
    0,
    1,
    1,
  ).data;
  return [r / 255, g / 255, b / 255];
}

function resolveMenuConfig(
  config: IMenuConfig | undefined,
): IResolvedMenuConfig {
  return {
    blur: config?.blur ?? 25,
    morphBlur: config?.morphBlur ?? 1,
    tintColor: parseColor(config?.tintColor),
    tintOpacity: config?.tintOpacity ?? null,
    saturation: config?.saturation ?? 1,
    refraction: config?.refraction ?? 1,
    rim: config?.rim ?? 1,
    shine: config?.shine ?? 1,
    highlightOpacity: config?.highlightOpacity ?? 1,
    jelly: config?.jelly ?? 1,
    speed: config?.speed ?? 1,
  };
}

function resolveTriggerConfig(
  config: IMenuTriggerConfig | undefined,
): IResolvedTriggerConfig {
  return {
    morphOrigin: config?.morphOrigin ?? "trigger",
    shrink: config?.shrink ?? null,
    absorb: config?.absorb ?? null,
    blur: config?.blur ?? 25,
    tintColor: parseColor(config?.tintColor),
    tintOpacity: config?.tintOpacity ?? null,
    saturation: config?.saturation ?? 1,
    refraction: config?.refraction ?? 1,
    rim: config?.rim ?? 1,
    shine: config?.shine ?? 1,
    jelly: config?.jelly ?? 1,
  };
}

function tintAlpha(o: IResolvedMenuConfig | IResolvedTriggerConfig): number {
  return o.tintOpacity ?? (o.tintColor ? MENU_RENDERER_TINT_ALPHA : 0);
}

export { resolveMenuConfig, resolveTriggerConfig, tintAlpha };
