import { useState } from "react";
import {
  CALENDAR_FIRST_YEAR,
  CALENDAR_YEARS,
} from "@/constants/components/calendar.const";
import type { IMonth, IShownMonth } from "../interface";
import { shiftMonth } from "../utils/calendar.util";

function useShownMonth<T extends Date>(today: T): IShownMonth {
  const [shown, setShown] = useState<IMonth>(
    (): IMonth => ({
      year: today.getFullYear(),
      month: today.getMonth(),
    }),
  );
  const [direction, setDirection] = useState<number>(1);

  const turn = <T extends number>(by: T) => {
    const next: IMonth = shiftMonth(shown, by);
    if (
      next.year >= CALENDAR_FIRST_YEAR &&
      next.year < CALENDAR_FIRST_YEAR + CALENDAR_YEARS.length
    ) {
      setDirection(by);
      setShown(next);
    }
  };

  return { shown, setShown, direction, turn };
}

export { useShownMonth };
