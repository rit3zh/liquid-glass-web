import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IMaterialPicker } from "./interface";
import { asMaterial } from "./utils/demos.util";

const MaterialPickerBase: FC<IMaterialPicker> = ({
  value,
  onChange,
}: IMaterialPicker &
  React.ComponentProps<typeof MaterialPickerBase>): React.ReactNode &
  React.JSX.Element => {
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <SegmentedControl
      aria-label="Material"
      value={value}
      onValueChange={(v: string) => onChange(asMaterial(v))}
      colorScheme={scheme}
      className="absolute bottom-5 left-1/2 -translate-x-1/2"
    >
      <SegmentedControl.Item value="regular">Regular</SegmentedControl.Item>
      <SegmentedControl.Item value="clear">Clear</SegmentedControl.Item>
    </SegmentedControl>
  );
};

const MaterialPicker = registerComponent("MaterialPicker", MaterialPickerBase);

export { MaterialPicker };
