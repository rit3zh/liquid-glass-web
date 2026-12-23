import type { TargetAndTransition, Transition, Variants } from "motion/react";
import {
  NUMERIC_TEXT_BLUR,
  NUMERIC_TEXT_FADE,
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_HIDDEN_SCALE,
  NUMERIC_TEXT_ROLL,
  NUMERIC_TEXT_SEQUENCE,
  NUMERIC_TEXT_TRAVEL,
} from "@/constants/components/numeric-text.const";
import type { INumericChange } from "../interface";

function digitsOf(value: number): Map<number, string> {
  const text: string = String(value);
  return new Map<number, string>(
    Array.from(text, (digit: string, index: number): [number, string] => [
      text.length - 1 - index,
      digit,
    ]),
  );
}

function changeTo(value: number, from: INumericChange): INumericChange {
  const before: Map<number, string> = digitsOf(from.value);
  const after: Map<number, string> = digitsOf(value);
  const places: Array<number> = [
    ...new Set<number>([...before.keys(), ...after.keys()]),
  ]
    .filter((place: number): boolean => before.get(place) !== after.get(place))
    .toSorted((a: number, b: number): number => b - a);
  return { value, direction: value > from.value ? 1 : -1, places };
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
  const delay: number =
    Math.max(change.places.indexOf(place), 0) * NUMERIC_TEXT_SEQUENCE;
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

export { changeTo, digitsOf, digitTiming, digitVariants, hiddenDigit };
