interface INumericChange {
  value: number;
  text: string;
  direction: number;
  places: Array<number>;
}

interface INumericText {
  value: number;
}

interface INumericLabel {
  text: string;
  value: number;
}

export { type INumericChange, type INumericLabel, type INumericText };
