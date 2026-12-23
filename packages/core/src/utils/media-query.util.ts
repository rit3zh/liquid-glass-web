import {
  MEDIA_DARK_SCHEME_QUERY,
  MEDIA_REDUCED_MOTION_QUERY,
} from "../constants/media-query.const";

const darkQuery: MediaQueryList | null =
  typeof window === "undefined"
    ? null
    : window.matchMedia(MEDIA_DARK_SCHEME_QUERY);

const reducedMotionQuery: MediaQueryList | null =
  typeof window === "undefined"
    ? null
    : window.matchMedia(MEDIA_REDUCED_MOTION_QUERY);

function subscribeDarkScheme(change: () => void): () => void {
  const query: MediaQueryList = window.matchMedia(MEDIA_DARK_SCHEME_QUERY);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

function isSystemDark(): boolean {
  return window.matchMedia(MEDIA_DARK_SCHEME_QUERY).matches;
}

export { darkQuery, isSystemDark, reducedMotionQuery, subscribeDarkScheme };
