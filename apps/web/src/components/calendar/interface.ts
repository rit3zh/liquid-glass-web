interface ICalendarArrow {
  label: string;
  svg: string;
  by: number;
}

interface IWheelOption {
  value: number;
  label: string;
}

interface IMonthDays {
  offset: number;
  count: number;
}

interface ICalendarWheels {
  shown: IMonth;
  onChange: (next: IMonth) => void;
}

interface ICalendarDays {
  shown: IMonth;
  today: Date;
  selected: Date;
  onSelect: (date: Date) => void;
}

interface IShownMonth {
  shown: IMonth;
  setShown: (next: IMonth) => void;
  direction: number;
  turn: <T extends number>(by: T) => void;
}

interface IMonth {
  year: number;
  month: number;
}

export {
  type ICalendarArrow,
  type ICalendarDays,
  type ICalendarWheels,
  type IMonth,
  type IMonthDays,
  type IShownMonth,
  type IWheelOption,
};
