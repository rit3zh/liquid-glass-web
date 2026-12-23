import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { ISegmentedControlItem } from "./interface";

const SegmentedControlItemBase: FC<ISegmentedControlItem> = (
  _props: ISegmentedControlItem,
): null => {
  return null;
};

const SegmentedControlItem = registerComponent(
  "SegmentedControl.Item",
  SegmentedControlItemBase,
);

export { SegmentedControlItem };
