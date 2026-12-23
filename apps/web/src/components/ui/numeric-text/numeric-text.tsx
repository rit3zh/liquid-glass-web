import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { FC } from "react";
import {
  NUMERIC_TEXT_ADVANCE,
  NUMERIC_TEXT_SHOWN,
} from "@/constants/components/numeric-text.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { INumericChange, INumericText } from "./interface";
import {
  changeTo,
  digitTiming,
  digitVariants,
  glyphsOf,
  hiddenDigit,
} from "./utils/numeric-text.util";

const NumericTextBase: FC<INumericText> = ({
  value,
}: INumericText &
  React.ComponentProps<typeof NumericTextBase>): React.ReactNode &
  React.JSX.Element => {
  const reduced: boolean | null = useReducedMotion();
  const text = String(value);
  const [change, setChange] = useState<INumericChange>({
    value,
    text,
    direction: 1,
    places: [],
  });
  const current: INumericChange =
    change.value === value ? change : changeTo(value, text, change);
  if (current !== change) {
    setChange(current);
  }

  if (reduced) {
    return <>{value}</>;
  }

  const digits: Array<[number, string]> = [...glyphsOf(text)];
  return (
    <span className="relative inline-grid h-[1.5em] w-full place-items-center tabular-nums">
      <span className="sr-only">{value}</span>
      <AnimatePresence initial={false} custom={current}>
        {digits.map(([place, digit]: [number, string]): React.JSX.Element => {
          const x = `${((digits.length - 1) / 2 - place) * NUMERIC_TEXT_ADVANCE}em`;
          return (
            <motion.span
              key={`${place}:${digit}`}
              aria-hidden="true"
              variants={digitVariants(place)}
              initial={{ x, ...hiddenDigit(current.direction) }}
              animate={{ x, ...NUMERIC_TEXT_SHOWN }}
              exit="gone"
              transition={digitTiming(current, place)}
              className="col-start-1 row-start-1"
            >
              {digit}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
};

const NumericText = registerComponent("NumericText", NumericTextBase);

export { NumericText };
