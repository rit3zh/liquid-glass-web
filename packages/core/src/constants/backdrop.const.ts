const BACKDROP_PINNED_MARGIN = 96;
const BACKDROP_IGNORE_SELECTOR = "[data-glass-view], [data-glass-ignore]";
const BACKDROP_MEDIA_SELECTOR = "img, video, canvas:not([data-glass-canvas])";

const BACKDROP_COMPOSITED_PROPERTIES: Array<string> = [
  "opacity",
  "transform",
  "translate",
  "scale",
  "rotate",
  "filter",
];

export {
  BACKDROP_COMPOSITED_PROPERTIES,
  BACKDROP_IGNORE_SELECTOR,
  BACKDROP_MEDIA_SELECTOR,
  BACKDROP_PINNED_MARGIN,
};
