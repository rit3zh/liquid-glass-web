import type { ITopBlurLayer } from "@/components/top-blur/interface";
import { fadeMask } from "@/components/top-blur/utils/top-blur.util";

const TOP_BLUR_REVEAL_DISTANCE = 48;

const TOP_BLUR_LAYERS: Array<ITopBlurLayer> = [
  { blur: 1, mask: fadeMask(100) },
  { blur: 2, mask: fadeMask(80) },
  { blur: 4, mask: fadeMask(60) },
  { blur: 6, mask: fadeMask(45) },
];

const TOP_BLUR_WASH_MASK: string = fadeMask(100);

export { TOP_BLUR_LAYERS, TOP_BLUR_REVEAL_DISTANCE, TOP_BLUR_WASH_MASK };
