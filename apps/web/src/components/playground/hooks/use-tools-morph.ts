import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { useState } from "react";
import {
  PLAYGROUND_TOOLS_APART,
  PLAYGROUND_TOOLS_GOOEY,
  PLAYGROUND_TOOLS_STRETCH,
  PLAYGROUND_TOOLS_SWELL,
} from "@/constants/components/playground.const";

function useToolsMorph() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const scale = useMotionValue(1);
  const goo = useMotionValue(PLAYGROUND_TOOLS_APART);
  const [spacing, setSpacing] = useState(PLAYGROUND_TOOLS_APART);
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
