import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import type { MotionValue } from "motion/react";
import { useState } from "react";
import {
  PLAYGROUND_TOOLS_APART,
  PLAYGROUND_TOOLS_GOOEY,
  PLAYGROUND_TOOLS_STRETCH,
  PLAYGROUND_TOOLS_SWELL,
} from "@/constants/components/playground.const";
import type { IToolsMorph } from "../interface";

function useToolsMorph(): IToolsMorph {
  const [open, setOpen] = useState<boolean>(false);
  const reduced: boolean | null = useReducedMotion();
  const scale: MotionValue<number> = useMotionValue<number>(1);
  const goo: MotionValue<number> = useMotionValue<number>(
    PLAYGROUND_TOOLS_APART,
  );
  const [spacing, setSpacing] = useState<number>(PLAYGROUND_TOOLS_APART);
  useMotionValueEvent(goo, "change", setSpacing);

  const toggle = () => {
    setOpen(!open);
    if (!reduced) {
      animate(
        goo,
        [
          goo.get(),
          PLAYGROUND_TOOLS_GOOEY,
          PLAYGROUND_TOOLS_GOOEY,
          PLAYGROUND_TOOLS_APART,
        ],
        PLAYGROUND_TOOLS_STRETCH,
      );
      animate(
        scale,
        open ? [scale.get(), 0.94, 1.12, 1] : [scale.get(), 1.14, 0.95, 1],
        PLAYGROUND_TOOLS_SWELL,
      );
    }
  };

  return { open, scale, spacing, toggle };
}

export { useToolsMorph };
