import type { TargetAndTransition } from "motion/react";
import type {
  ISpringTransition,
  ITimedSpringTransition,
} from "@/constants/interface";

const NUMERIC_TEXT_FADE: ISpringTransition = {
  type: "spring",
  stiffness: 344,
  damping: 37,
  mass: 1,
};

const NUMERIC_TEXT_ROLL: ISpringTransition = {
  type: "spring",
  stiffness: 470,
  damping: 34,
  mass: 2,
};

const NUMERIC_TEXT_GLIDE: ITimedSpringTransition = {
  type: "spring",
  duration: 0.5,
  bounce: 0,
};

const NUMERIC_TEXT_SEQUENCE = 0.11;
const NUMERIC_TEXT_SPREAD = 0.33;
const NUMERIC_TEXT_INK = 0.727;

const NUMERIC_TEXT_TRAVEL = NUMERIC_TEXT_INK * 0.59375;

const NUMERIC_TEXT_BLUR = NUMERIC_TEXT_INK * 0.25;

const NUMERIC_TEXT_HIDDEN_SCALE = 0.4;
const NUMERIC_TEXT_ADVANCE = 0.64;

const NUMERIC_TEXT_LETTER = /\p{L}/u;
const NUMERIC_TEXT_LETTER_PLACE = 1000;
const NUMERIC_TEXT_UNPLACED = -1;

const NUMERIC_TEXT_SHOWN: TargetAndTransition = {
  y: "0em",
  scale: 1,
  opacity: 1,
  filter: "blur(0em)",
};

export {
  NUMERIC_TEXT_ADVANCE,
  NUMERIC_TEXT_BLUR,
  NUMERIC_TEXT_FADE,
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_HIDDEN_SCALE,
  NUMERIC_TEXT_INK,
  NUMERIC_TEXT_LETTER,
  NUMERIC_TEXT_LETTER_PLACE,
  NUMERIC_TEXT_ROLL,
  NUMERIC_TEXT_SEQUENCE,
  NUMERIC_TEXT_SHOWN,
  NUMERIC_TEXT_SPREAD,
  NUMERIC_TEXT_TRAVEL,
  NUMERIC_TEXT_UNPLACED,
};
