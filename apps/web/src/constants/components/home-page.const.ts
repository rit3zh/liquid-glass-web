import type {
  InertiaOptions,
  TargetAndTransition,
  Transition,
} from "motion/react";
import type { THomeLoupeStyle } from "@/components/home-page/interface";

const HOME_GITHUB_REPO = "rit3zh/liquid-glass-web";

const HOME_BUTTON_CLASS = "h-11 rounded-full px-6 text-[15px]";

const HOME_LOUPE_STYLE: THomeLoupeStyle = {
  "--loupe": "clamp(9rem, 19vw, 13.75rem)",
};

const HOME_IDLE_DELAY_MS = 1500;

const HOME_LOUPE_HIDDEN: TargetAndTransition = { opacity: 0, scale: 0.85 };

const HOME_LOUPE_SHOWN: TargetAndTransition = { opacity: 1, scale: 1 };

const HOME_LOUPE_PRESSED: TargetAndTransition = { scale: 1.06 };

const HOME_LOUPE_TRANSITION: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 24,
  delay: 0.3,
};

const HOME_LOUPE_DRAG_TRANSITION: InertiaOptions = {
  power: 0.2,
  timeConstant: 240,
  bounceStiffness: 320,
  bounceDamping: 32,
};

export {
  HOME_BUTTON_CLASS,
  HOME_GITHUB_REPO,
  HOME_IDLE_DELAY_MS,
  HOME_LOUPE_DRAG_TRANSITION,
  HOME_LOUPE_HIDDEN,
  HOME_LOUPE_PRESSED,
  HOME_LOUPE_SHOWN,
  HOME_LOUPE_STYLE,
  HOME_LOUPE_TRANSITION,
};
