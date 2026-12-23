interface INumericChange {
  value: number;
  direction: number;
  places: Array<number>;
}

interface INumericText {
  value: number;
}

export { type INumericChange, type INumericText };
