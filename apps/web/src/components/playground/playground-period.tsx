import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundPeriodBase = () => {
  const [period, setPeriod] = useState("week");
  const scheme = useDemoScheme();
  return (
    <SegmentedControl
      aria-label="Period"
      value={period}
      onValueChange={setPeriod}
      colorScheme={scheme}
      height={36}
      className="w-full"
    >
      <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
      <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
      <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
      <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
    </SegmentedControl>
  );
};

const PlaygroundPeriod = registerComponent(
  "PlaygroundPeriod",
  PlaygroundPeriodBase,
);

export { PlaygroundPeriod };
