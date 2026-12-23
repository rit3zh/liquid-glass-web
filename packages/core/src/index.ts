export { Backdrop } from "./backdrop/backdrop";
export { DomBackdrop } from "./backdrop/dom-backdrop";
export { GlassEngine } from "./engine/engine";
export type { IGlassOptics, IRect, TGlassVariant } from "./interface";
export type {
  IGlassStats,
  IGlassViewHandle,
  TGlassScheduler,
} from "./engine/interface";
export { MediaBackdrop } from "./backdrop/media-backdrop";
export { parseRgba } from "./utils/color.util";
export { isOpticKey, marginOf, sizeScale } from "./engine/utils/optics.util";
export { holdSelection } from "./utils/pointer.util";
export { GLASS_VARIANTS, GLASS_VARIANT_NAMES } from "./constants/optics.const";
