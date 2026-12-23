import { AnimatePresence, motion } from "motion/react";
import type { PanInfo } from "motion/react";
import { useRef, useState } from "react";
import type { FC, RefObject } from "react";
import chevronRight from "@/assets/symbols/playground/chevron.right.semibold.svg?raw";
import { GlassView } from "@liquid-glass/react";
import { NumericLabel } from "@/components/ui/numeric-text";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  CALENDAR_ARROWS,
  CALENDAR_FADE_TRANSITION,
  CALENDAR_HIDDEN_FADE,
  CALENDAR_MONTHS,
  CALENDAR_PAGE_TRANSITION,
  CALENDAR_PAGE_VARIANTS,
  CALENDAR_SHOWN_FADE,
  CALENDAR_SWIPE_DISTANCE,
  CALENDAR_WEEK_HEIGHT,
  CALENDAR_WEEKDAYS,
  CALENDAR_WHEEL_HEIGHT,
} from "@/constants/components/calendar.const";
import { NUMERIC_TEXT_GLIDE } from "@/constants/components/numeric-text.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { CalendarDays } from "./calendar-days";
import { CalendarWheels } from "./calendar-wheels";
import { useShownMonth } from "./hooks/use-shown-month";
import type { ICalendarArrow } from "./interface";
import { daysIn } from "./utils/calendar.util";

const CalendarBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [today] = useState<Date>((): Date => new Date());
  const [selected, setSelected] = useState<Date>(today);
  const { shown, setShown, direction, turn } = useShownMonth(today);
  const [choosing, setChoosing] = useState<boolean>(false);
  const swiped = useRef<boolean>(false);

  const { offset, count } = daysIn(shown);
  const title = `${CALENDAR_MONTHS[shown.month]?.label} ${shown.year}`;
  const weeks = Math.ceil((offset + count) / 7);

  return (
    <GlassView className="rounded-[28px] px-3 pt-2.5 pb-3 [--blue:#007AFF] dark:[--blue:#0A84FF]">
      <div className="flex h-10 items-center justify-between pr-1 pl-2">
        <button
          type="button"
          aria-expanded={choosing}
          onClick={() => setChoosing(!choosing)}
          className={cn(
            "flex items-center gap-1.5 rounded-md text-[17px] font-semibold tracking-[-0.015em] transition-colors active:opacity-50",
            choosing && "text-(--blue)",
          )}
        >
          <span aria-live="polite">
            <NumericLabel text={title} value={shown.year * 12 + shown.month} />
          </span>
          <motion.span
            layout="position"
            layoutDependency={title}
            transition={NUMERIC_TEXT_GLIDE}
            className="inline-flex"
          >
            <SfSymbol
              svg={chevronRight}
              className={cn(
                "text-[12px] text-(--blue) transition-[rotate] duration-300 ease-out-quint",
                choosing && "rotate-90",
              )}
            />
          </motion.span>
        </button>
        <div
          inert={choosing}
          className={cn(
            "flex text-(--blue) transition-opacity duration-200",
            choosing && "opacity-0",
          )}
        >
          {CALENDAR_ARROWS.map(({ label, svg, by }: ICalendarArrow) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => turn<number>(by)}
              className="grid size-8 place-items-center rounded-full active:opacity-40"
            >
              <SfSymbol svg={svg} className="text-[18px]" />
            </button>
          ))}
        </div>
      </div>
      <motion.div
        initial={false}
        animate={{
          height: choosing
            ? CALENDAR_WHEEL_HEIGHT
            : 24 + weeks * CALENDAR_WEEK_HEIGHT,
        }}
        transition={CALENDAR_PAGE_TRANSITION}
        className="relative overflow-hidden"
      >
        <AnimatePresence initial={false}>
          {choosing ? (
            <motion.div
              key="wheels"
              initial={CALENDAR_HIDDEN_FADE}
              animate={CALENDAR_SHOWN_FADE}
              exit={CALENDAR_HIDDEN_FADE}
              transition={CALENDAR_FADE_TRANSITION}
              className="absolute inset-x-0 top-0"
            >
              <CalendarWheels shown={shown} onChange={setShown} />
            </motion.div>
          ) : (
            <motion.div
              key="days"
              initial={CALENDAR_HIDDEN_FADE}
              animate={CALENDAR_SHOWN_FADE}
              exit={CALENDAR_HIDDEN_FADE}
              transition={CALENDAR_FADE_TRANSITION}
              className="absolute inset-x-0 top-0"
            >
              <div
                aria-hidden="true"
                className="grid h-6 grid-cols-7 place-items-center text-[11px] font-semibold text-black/30 uppercase dark:text-white/30"
              >
                {CALENDAR_WEEKDAYS.map((name: string): React.JSX.Element => (
                  <span key={name}>{name}</span>
                ))}
              </div>
              <div className="relative">
                <AnimatePresence initial={false} custom={direction}>
                  <motion.div
                    key={`${shown.year}-${shown.month}`}
                    custom={direction}
                    variants={CALENDAR_PAGE_VARIANTS}
                    initial="before"
                    animate="shown"
                    exit="after"
                    transition={CALENDAR_PAGE_TRANSITION}
                    drag="x"
                    dragSnapToOrigin
                    dragElastic={0.7}
                    dragConstraints={{ left: 0, right: 0 }}
                    onPointerDownCapture={() => {
                      swiped.current = false;
                    }}
                    onDragStart={() => {
                      swiped.current = true;
                    }}
                    onDragEnd={(
                      _: MouseEvent | TouchEvent | PointerEvent,
                      { offset: moved }: PanInfo,
                    ) => {
                      if (Math.abs(moved.x) > CALENDAR_SWIPE_DISTANCE) {
                        turn(moved.x < 0 ? 1 : -1);
                      }
                    }}
                    className="absolute inset-x-0 top-0 touch-pan-y"
                  >
                    <CalendarDays
                      shown={shown}
                      today={today}
                      selected={selected}
                      onSelect={(date: Date) => {
                        if (!swiped.current) {
                          setSelected(date);
                        }
                      }}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </GlassView>
  );
};

const Calendar = registerComponent("Calendar", CalendarBase);

export { Calendar };
