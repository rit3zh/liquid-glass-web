import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SegmentedStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [period, setPeriod] = useState<string>("week");
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <div className="w-full max-w-[340px] px-6">
      <SegmentedControl
        aria-label="Period"
        value={period}
        onValueChange={setPeriod}
        colorScheme={scheme}
        className="w-full"
      >
        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
        <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
        <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
      </SegmentedControl>
    </div>
  );
};

const SegmentedStage = registerComponent("SegmentedStage", SegmentedStageBase);

export { SegmentedStage };
