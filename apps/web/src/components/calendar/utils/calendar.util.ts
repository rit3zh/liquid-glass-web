import type { TWheelPickerClassNames } from "@/components/ui/wheel-picker";
import { CALENDAR_WHEEL_ROW_CLASS } from "@/constants/components/calendar.const";
import { cn } from "@liquid-glass/react/utils/cn";
import type { IMonth, IMonthDays } from "../interface";

function daysIn({ year, month }: IMonth): IMonthDays {
  return {
    offset: new Date(year, month, 1).getDay(),
    count: new Date(year, month + 1, 0).getDate(),
  };
}

function wheelClassNames<T extends string>(corners: T): TWheelPickerClassNames {
  return {
    optionItem: cn(
      CALENDAR_WHEEL_ROW_CLASS,
      "text-black/35 dark:text-white/35",
    ),
    highlightWrapper: cn(
      corners,
      "bg-[#ededf0] text-foreground dark:bg-[#48484b] dark:text-foreground",
    ),
    highlightItem: cn(CALENDAR_WHEEL_ROW_CLASS, "font-normal!"),
  };
}

function shiftMonth({ year, month }: IMonth, by: number): IMonth {
  const date = new Date(year, month + by, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export { daysIn, shiftMonth, wheelClassNames };
