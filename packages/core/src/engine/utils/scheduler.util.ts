import type { TGlassScheduler } from "../interface";

const rafScheduler: TGlassScheduler = (callback: () => void) => {
  requestAnimationFrame(callback);
};

export { rafScheduler };
