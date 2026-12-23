import type { TargetAndTransition, Transition } from "motion/react";

const THEME_GLYPH_CENTER = 12;
const THEME_GLYPH_ORBIT = 9;
const THEME_GLYPH_DROPLET_RADIUS = 1.6;
const THEME_GLYPH_TWIST = Math.PI * 0.75;
const THEME_GLYPH_STAGGER = 0.025;
const THEME_GLYPH_SETTLE_MS = 1400;

const THEME_GLYPH_DROPLETS: Array<number> = Array.from(
  { length: 8 },
  (_, index) => (index * Math.PI) / 4,
);

const THEME_GLYPH_GOO = "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -1.5";

const THEME_GLYPH_CORE: Record<"moon" | "sun", TargetAndTransition> = {
  sun: { cx: 12, cy: 12, r: 4.6 },
  moon: { cx: 12, cy: 12, r: 8.8 },
};

const THEME_GLYPH_BITE: Record<"moon" | "sun", TargetAndTransition> = {
  sun: { cx: 27, cy: -3, r: 5 },
  moon: { cx: 16.6, cy: 7.6, r: 7.2 },
};

const THEME_GLYPH_STILL: Transition = { duration: 0 };

const THEME_GLYPH_DROPLET_SPRING: Transition = {
  type: "spring",
  stiffness: 190,
  damping: 17,
};

const THEME_GLYPH_CORE_SPRING: Transition = {
  type: "spring",
  stiffness: 240,
  damping: 15,
};

const THEME_GLYPH_BITE_SPRING: Transition = {
  type: "spring",
  stiffness: 170,
  damping: 19,
};

export {
  THEME_GLYPH_BITE,
  THEME_GLYPH_BITE_SPRING,
  THEME_GLYPH_CENTER,
  THEME_GLYPH_CORE,
  THEME_GLYPH_CORE_SPRING,
  THEME_GLYPH_DROPLET_RADIUS,
  THEME_GLYPH_DROPLET_SPRING,
  THEME_GLYPH_DROPLETS,
  THEME_GLYPH_GOO,
  THEME_GLYPH_ORBIT,
  THEME_GLYPH_SETTLE_MS,
  THEME_GLYPH_STAGGER,
  THEME_GLYPH_STILL,
  THEME_GLYPH_TWIST,
};
