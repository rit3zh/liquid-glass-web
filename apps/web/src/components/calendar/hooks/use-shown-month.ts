import { useState } from "react";
import {
  CALENDAR_FIRST_YEAR,
  CALENDAR_YEARS,
} from "@/constants/components/calendar.const";
import type { IMonth } from "../interface";
import { shiftMonth } from "../utils/calendar.util";

function useShownMonth(today: Date) {
  const [shown, setShown] = useState<IMonth>(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));
  const [direction, setDirection] = useState(1);

  const turn = (by: number) => {
    const next = shiftMonth(shown, by);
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
