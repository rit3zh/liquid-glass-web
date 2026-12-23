import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SegmentedStage } from "./segmented-stage";

const SegmentedDemoBase = () => {
  return (
    <Demo>
      <SegmentedStage />
    </Demo>
  );
};

const SegmentedDemo = registerComponent("SegmentedDemo", SegmentedDemoBase);

export { SegmentedDemo };
