import type { Transition } from "motion/react";

const PROSE_COPIED_FOR = 1600;

const PROSE_TAB_PILL_TRANSITION: Transition = {
  type: "spring",
  duration: 0.4,
  bounce: 0.12,
};

export { PROSE_COPIED_FOR, PROSE_TAB_PILL_TRANSITION };
