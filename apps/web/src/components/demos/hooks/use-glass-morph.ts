import {
  animate,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { useState } from "react";
import {
  DEMOS_MORPH_APART,
  DEMOS_MORPH_DEFOCUS,
  DEMOS_MORPH_GOOEY,
  DEMOS_MORPH_STRETCH,
  DEMOS_MORPH_SWELL,
} from "@/constants/components/demos.const";

function useGlassMorph() {
  const [expanded, setExpanded] = useState(false);
  const reduced = useReducedMotion();
  const scale = useMotionValue(1);
  const blur = useMotionValue(0);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const goo = useMotionValue(DEMOS_MORPH_APART);
  const [spacing, setSpacing] = useState(DEMOS_MORPH_APART);
  useMotionValueEvent(goo, "change", setSpacing);

  const toggle = () => {
    setExpanded((on) => !on);
    if (!reduced) {
      animate(scale, [scale.get(), 1.24, 0.96, 1], DEMOS_MORPH_SWELL);
      animate(blur, [blur.get(), 6.75, 0], DEMOS_MORPH_DEFOCUS);
      animate(
        goo,
        [goo.get(), DEMOS_MORPH_GOOEY, DEMOS_MORPH_GOOEY, DEMOS_MORPH_APART],
        DEMOS_MORPH_STRETCH,
      );
    }
  };

  return { expanded, scale, filter, spacing, toggle };
}

export { useGlassMorph };
