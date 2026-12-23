import { motion } from "motion/react";
import type { ComponentType } from "react";
import { registerComponent } from "../utils/register-component.util";
import { GlassView } from "./glass-view";
import type { TMotionGlassView } from "./interface";

const MotionGlassViewBase: ComponentType<TMotionGlassView> =
  motion.create(GlassView);

const MotionGlassView = registerComponent(
  "MotionGlassView",
  MotionGlassViewBase,
);

export { MotionGlassView };
