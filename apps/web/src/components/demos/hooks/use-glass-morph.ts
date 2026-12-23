import {
  animate,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import type { MotionValue } from "motion/react";
import { useState } from "react";
import {
  DEMOS_MORPH_APART,
  DEMOS_MORPH_DEFOCUS,
  DEMOS_MORPH_GOOEY,
  DEMOS_MORPH_STRETCH,
  DEMOS_MORPH_SWELL,
} from "@/constants/components/demos.const";
import type { IGlassMorph } from "../interface";

function useGlassMorph(): IGlassMorph {
  const [expanded, setExpanded] = useState<boolean>(false);
  const reduced: boolean | null = useReducedMotion();
  const scale: MotionValue<number> = useMotionValue<number>(1);
  const blur: MotionValue<number> = useMotionValue<number>(0);
  const filter: MotionValue<string> = useMotionTemplate`blur(${blur}px)`;
  const goo: MotionValue<number> = useMotionValue<number>(DEMOS_MORPH_APART);
  const [spacing, setSpacing] = useState<number>(DEMOS_MORPH_APART);
  useMotionValueEvent(goo, "change", setSpacing);

  const toggle = () => {
    setExpanded((on: boolean): boolean => !on);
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
