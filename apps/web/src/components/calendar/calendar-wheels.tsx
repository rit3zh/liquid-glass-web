import type { FC } from "react";
import { WheelPicker, WheelPickerWrapper } from "@/components/ui/wheel-picker";
import {
  CALENDAR_MONTHS,
  CALENDAR_YEARS,
} from "@/constants/components/calendar.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ICalendarWheels } from "./interface";
import { wheelClassNames } from "./utils/calendar.util";

const CalendarWheelsBase: FC<ICalendarWheels> = ({
  shown,
  onChange,
}: ICalendarWheels &
  React.ComponentProps<typeof CalendarWheelsBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <WheelPickerWrapper className="w-full rounded-none border-0 bg-transparent px-0 shadow-none dark:bg-transparent">
      <div role="group" aria-label="Month" className="flex flex-[3]">
        <WheelPicker
          infinite
          options={CALENDAR_MONTHS}
          value={shown.month}
          onValueChange={(month: number) => onChange({ ...shown, month })}
          classNames={wheelClassNames("rounded-s-full")}
        />
      </div>
      <div role="group" aria-label="Year" className="flex flex-[2]">
        <WheelPicker
          options={CALENDAR_YEARS}
          value={shown.year}
          onValueChange={(year: number) => onChange({ ...shown, year })}
          classNames={wheelClassNames("rounded-e-full")}
        />
      </div>
    </WheelPickerWrapper>
  );
};

const CalendarWheels = registerComponent("CalendarWheels", CalendarWheelsBase);

export { CalendarWheels };
