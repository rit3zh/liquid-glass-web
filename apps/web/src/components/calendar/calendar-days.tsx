import type { FC } from "react";
import {
  CALENDAR_DAY_NAME,
  CALENDAR_WEEK_HEIGHT,
} from "@/constants/components/calendar.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ICalendarDays, IMonthDays } from "./interface";
import { daysIn } from "./utils/calendar.util";

const CalendarDaysBase: FC<ICalendarDays> = ({
  shown,
  today,
  selected,
  onSelect,
}: ICalendarDays &
  React.ComponentProps<typeof CalendarDaysBase>): React.ReactNode &
  React.JSX.Element => {
  const { offset, count }: IMonthDays = daysIn(shown);
  return (
    <div className="grid grid-cols-7 place-items-center text-[18px] tracking-[-0.01em]">
      {Array.from(
        { length: count },
        (_: unknown, index: number): React.JSX.Element => {
          const date: Date = new Date(shown.year, shown.month, index + 1);
          const chosen: boolean =
            date.toDateString() === selected.toDateString();
          const isToday: boolean = date.toDateString() === today.toDateString();
          return (
            <div
              key={index}
              style={{
                height: CALENDAR_WEEK_HEIGHT,
                gridColumnStart: index === 0 ? offset + 1 : undefined,
              }}
              className="grid w-full place-items-center"
            >
              <button
                type="button"
                aria-label={CALENDAR_DAY_NAME.format(date)}
                aria-pressed={chosen}
                aria-current={isToday ? "date" : undefined}
                onClick={() => onSelect(date)}
                className={cn(
                  "grid size-[34px] place-items-center rounded-full",
                  isToday && !chosen && "text-(--blue)",
                  chosen && "font-semibold",
                  chosen && isToday && "bg-(--blue) text-white",
                  chosen && !isToday && "bg-(--blue)/15 text-(--blue)",
                )}
              >
                {index + 1}
              </button>
            </div>
          );
        },
      )}
    </div>
  );
};

const CalendarDays = registerComponent("CalendarDays", CalendarDaysBase);

export { CalendarDays };
