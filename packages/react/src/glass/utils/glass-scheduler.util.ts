import { frame } from "motion/react";
import { GlassEngine } from "@liquid-glass/core";
import type { TGlassScheduler } from "@liquid-glass/core";

const postRenderScheduler: TGlassScheduler = (callback: () => void) => {
  frame.postRender(callback);
};

GlassEngine.setScheduler(postRenderScheduler);
