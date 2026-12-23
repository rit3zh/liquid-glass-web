import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { FC } from "react";
import {
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_SHOWN,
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

const NumericLabelBase: FC<INumericLabel> = ({
  text,
  value,
}: INumericLabel &
  React.ComponentProps<typeof NumericLabelBase>): React.ReactNode &
  React.JSX.Element => {
  const reduced: boolean | null = useReducedMotion();
  const [change, setChange] = useState<INumericChange>({
    value,
    text,
    direction: 1,
    places: [],
  });
  const current: INumericChange =
    change.text === text ? change : changeTo(value, text, change);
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
        {[...glyphsOf(text)].map(
          ([place, glyph]: [number, string]): React.JSX.Element => (
            <motion.span
              key={`${place}:${glyph}`}
              aria-hidden="true"
              layout="position"
              layoutDependency={text}
              variants={digitVariants(place)}
              initial={hiddenDigit(current.direction)}
              animate={NUMERIC_TEXT_SHOWN}
              exit="gone"
              transition={{
                ...digitTiming(current, place),
                layout: NUMERIC_TEXT_GLIDE,
              }}
              className="inline-block"
            >
              {glyph}
            </motion.span>
          ),
        )}
      </AnimatePresence>
    </span>
  );
};

const NumericLabel = registerComponent("NumericLabel", NumericLabelBase);

export { NumericLabel };
