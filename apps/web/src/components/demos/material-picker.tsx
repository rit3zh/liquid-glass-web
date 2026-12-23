import { useDemoScheme } from "@/components/demo";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IMaterialPicker } from "./interface";
import { asMaterial } from "./utils/demos.util";

const MaterialPickerBase = ({ value, onChange }: IMaterialPicker) => {
  const scheme = useDemoScheme();
  return (
    <SegmentedControl
      aria-label="Material"
      value={value}
      onValueChange={(v) => onChange(asMaterial(v))}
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
