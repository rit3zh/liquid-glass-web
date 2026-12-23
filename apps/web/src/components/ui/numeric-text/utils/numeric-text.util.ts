import type { TargetAndTransition, Transition, Variants } from "motion/react";
import {
  NUMERIC_TEXT_BLUR,
  NUMERIC_TEXT_FADE,
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_HIDDEN_SCALE,
  NUMERIC_TEXT_LETTER,
  NUMERIC_TEXT_LETTER_PLACE,
  NUMERIC_TEXT_ROLL,
  NUMERIC_TEXT_SEQUENCE,
  NUMERIC_TEXT_SPREAD,
  NUMERIC_TEXT_TRAVEL,
} from "@/constants/components/numeric-text.const";
import type { INumericChange } from "../interface";

function glyphsOf(text: string): Map<number, string> {
  return new Map<number, string>(
    Array.from(text, (glyph: string, index: number): [number, string] => [
      NUMERIC_TEXT_LETTER.test(glyph)
        ? NUMERIC_TEXT_LETTER_PLACE - index
        : text.length - 1 - index,
      glyph,
    ]),
  );
}

function changeTo(
  value: number,
  text: string,
  from: INumericChange,
): INumericChange {
  const before: Map<number, string> = glyphsOf(from.text);
  const after: Map<number, string> = glyphsOf(text);
  const places: Array<number> = [
    ...new Set<number>([...before.keys(), ...after.keys()]),
  ]
    .filter((place: number): boolean => before.get(place) !== after.get(place))
    .toSorted((a: number, b: number): number => b - a);
  return { value, text, direction: value > from.value ? 1 : -1, places };
}

function hiddenDigit(side: number): TargetAndTransition {
  return {
    y: `${side * NUMERIC_TEXT_TRAVEL}em`,
    scale: NUMERIC_TEXT_HIDDEN_SCALE,
    opacity: 0,
    filter: `blur(${NUMERIC_TEXT_BLUR}em)`,
  };
}

function digitTiming(change: INumericChange, place: number): Transition {
  const step: number = Math.min(
    NUMERIC_TEXT_SEQUENCE,
    NUMERIC_TEXT_SPREAD / Math.max(change.places.length - 1, 1),
  );
  const delay: number = Math.max(change.places.indexOf(place), 0) * step;
  return {
    ...NUMERIC_TEXT_FADE,
    delay,
    y: { ...NUMERIC_TEXT_ROLL, delay },
    x: NUMERIC_TEXT_GLIDE,
  };
}

function digitVariants(place: number): Variants {
  return {
    gone: (latest: INumericChange): TargetAndTransition => ({
      ...hiddenDigit(-latest.direction),
      transition: digitTiming(latest, place),
    }),
  };
}

export { changeTo, digitTiming, digitVariants, glyphsOf, hiddenDigit };
