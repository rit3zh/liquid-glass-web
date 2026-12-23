import { motion } from "motion/react";
import type { ComponentType } from "react";
import { registerComponent } from "../utils/register-component.util";
import { GlassLens } from "./glass-lens";
import type { TMotionGlassLens } from "./interface";

const MotionGlassLensBase: ComponentType<TMotionGlassLens> =
  motion.create(GlassLens);

const MotionGlassLens = registerComponent(
  "MotionGlassLens",
  MotionGlassLensBase,
);

export { MotionGlassLens };
