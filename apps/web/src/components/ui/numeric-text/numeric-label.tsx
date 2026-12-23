import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_SHOWN,
  NUMERIC_TEXT_UNPLACED,
} from "@/constants/components/numeric-text.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { INumericChange, INumericLabel } from "./interface";
import {
  changeTo,
  digitTiming,
  digitVariants,
  glyphsOf,
  hiddenDigit,
} from "./utils/numeric-text.util";

const NumericLabelBase = ({ text, value }: INumericLabel) => {
  const reduced = useReducedMotion();
  const [change, setChange] = useState<INumericChange>({
    value,
    text,
    direction: 1,
    places: [],
  });
  const current = change.text === text ? change : changeTo(value, text, change);
  if (current !== change) {
    setChange(current);
  }

  if (reduced) {
    return <>{text}</>;
  }

  return (
    <span className="relative inline-flex whitespace-pre tabular-nums">
      <span className="sr-only">{text}</span>
      <AnimatePresence initial={false} custom={current} mode="popLayout">
        {[...glyphsOf(text)].map(([place, glyph]) => (
          <motion.span
            key={place}
            aria-hidden="true"
            layout="position"
            layoutDependency={text}
            variants={digitVariants(NUMERIC_TEXT_UNPLACED)}
            initial={false}
            animate={NUMERIC_TEXT_SHOWN}
            exit="gone"
            transition={{ layout: NUMERIC_TEXT_GLIDE }}
            className="relative inline-block"
          >
            <span className="invisible">{glyph}</span>
            <AnimatePresence
              initial={current.places.length > 0}
              custom={current}
            >
              <motion.span
                key={glyph}
                variants={digitVariants(place)}
                initial={hiddenDigit(current.direction)}
                animate={NUMERIC_TEXT_SHOWN}
                exit="gone"
                transition={digitTiming(current, place)}
                className="absolute top-0 left-0"
              >
                {glyph}
              </motion.span>
            </AnimatePresence>
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
};

const NumericLabel = registerComponent("NumericLabel", NumericLabelBase);

export { NumericLabel };
