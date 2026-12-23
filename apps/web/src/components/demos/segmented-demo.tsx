import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SegmentedStage } from "./segmented-stage";

const SegmentedDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo>
      <SegmentedStage />
    </Demo>
  );
};

const SegmentedDemo = registerComponent("SegmentedDemo", SegmentedDemoBase);

export { SegmentedDemo };
