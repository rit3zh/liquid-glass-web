import type { ISpringPhysics, ISpringTransition } from "@/constants/interface";

const DOCS_RAIL_FOLD: ISpringTransition = {
  type: "spring",
  stiffness: 380,
  damping: 36,
  mass: 0.8,
};

const DOCS_RAIL_PILL_SPRING: ISpringTransition = {
  type: "spring",
  stiffness: 520,
  damping: 40,
  mass: 0.8,
};

const DOCS_RAIL_HOVER_SPRING: ISpringPhysics = {
  stiffness: 340,
  damping: 36,
  mass: 0.9,
};

const DOCS_RAIL_FADE_SPRING: ISpringPhysics = { stiffness: 260, damping: 34 };

export {
  DOCS_RAIL_FADE_SPRING,
  DOCS_RAIL_FOLD,
  DOCS_RAIL_HOVER_SPRING,
  DOCS_RAIL_PILL_SPRING,
};
