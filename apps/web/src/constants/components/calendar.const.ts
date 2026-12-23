import type { TargetAndTransition, Transition, Variants } from "motion/react";
import chevronLeft from "@/assets/symbols/playground/chevron.left.semibold.svg?raw";
import chevronRight from "@/assets/symbols/playground/chevron.right.semibold.svg?raw";
import type {
  ICalendarArrow,
  IWheelOption,
} from "@/components/calendar/interface";
import type { ITimedSpringTransition } from "@/constants/interface";

const CALENDAR_PAGE_TRANSITION: ITimedSpringTransition = {
  type: "spring",
  duration: 0.42,
  bounce: 0,
};

const CALENDAR_WEEKDAYS: Array<string> = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

const CALENDAR_MONTHS: Array<IWheelOption> = Array.from(
  { length: 12 },
  (_: unknown, month: number): IWheelOption => ({
    value: month,
    label: new Intl.DateTimeFormat("en", { month: "long" }).format(
      new Date(2000, month, 1),
    ),
  }),
);

const CALENDAR_FIRST_YEAR = 1900;

const CALENDAR_YEARS: Array<IWheelOption> = Array.from(
  { length: 201 },
  (_: unknown, index: number): IWheelOption => ({
    value: CALENDAR_FIRST_YEAR + index,
    label: String(CALENDAR_FIRST_YEAR + index),
  }),
);

const CALENDAR_DAY_NAME: Intl.DateTimeFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "full",
});

const CALENDAR_WEEK_HEIGHT = 36;
const CALENDAR_WHEEL_HEIGHT = 192;
const CALENDAR_SWIPE_DISTANCE = 48;

const CALENDAR_PAGE_VARIANTS: Variants = {
  before: (direction: number): TargetAndTransition => ({
    x: `${direction * 100}%`,
    opacity: 0,
  }),
  shown: { x: 0, opacity: 1 },
  after: (direction: number): TargetAndTransition => ({
    x: `${direction * -100}%`,
    opacity: 0,
  }),
};

const CALENDAR_WHEEL_ROW_CLASS = "text-[17px]! tabular-nums";

const CALENDAR_ARROWS: Array<ICalendarArrow> = [
  { label: "Previous month", svg: chevronLeft, by: -1 },
  { label: "Next month", svg: chevronRight, by: 1 },
];

const CALENDAR_HIDDEN_FADE: TargetAndTransition = { opacity: 0 };

const CALENDAR_SHOWN_FADE: TargetAndTransition = { opacity: 1 };

const CALENDAR_FADE_TRANSITION: Transition = { duration: 0.2 };

export {
  CALENDAR_ARROWS,
  CALENDAR_DAY_NAME,
  CALENDAR_FADE_TRANSITION,
  CALENDAR_FIRST_YEAR,
  CALENDAR_HIDDEN_FADE,
  CALENDAR_MONTHS,
  CALENDAR_PAGE_TRANSITION,
  CALENDAR_PAGE_VARIANTS,
  CALENDAR_SHOWN_FADE,
  CALENDAR_SWIPE_DISTANCE,
  CALENDAR_WEEK_HEIGHT,
  CALENDAR_WEEKDAYS,
  CALENDAR_WHEEL_HEIGHT,
  CALENDAR_WHEEL_ROW_CLASS,
  CALENDAR_YEARS,
};
