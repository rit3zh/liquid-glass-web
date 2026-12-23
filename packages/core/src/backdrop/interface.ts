import type { IPosition } from "../interface";

interface ISeenBox extends IPosition {
  r: number;
  b: number;
}

interface IBackdropImage {
  source: TMedia;
  width: number;
  height: number;
}

type TMedia = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;

interface IMediaBackdropOptions {
  live?: boolean;
}

export {
  type IMediaBackdropOptions,
  type IBackdropImage,
  type ISeenBox,
  type TMedia,
};
