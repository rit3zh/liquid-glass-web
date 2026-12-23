import type {
  WheelPickerClassNames,
  WheelPickerProps,
  WheelPickerValue,
  WheelPickerWrapper,
} from "@ncdai/react-wheel-picker";
import type { ComponentProps } from "react";

type TWheelPickerValue = WheelPickerValue;

type TWheelPickerClassNames = WheelPickerClassNames;

type TWheelPicker<TValue extends TWheelPickerValue> = WheelPickerProps<TValue>;

type TWheelPickerWrapper = ComponentProps<typeof WheelPickerWrapper>;

export {
  type TWheelPicker,
  type TWheelPickerClassNames,
  type TWheelPickerValue,
  type TWheelPickerWrapper,
};
