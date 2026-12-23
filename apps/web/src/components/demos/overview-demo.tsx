import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { OverviewStage } from "./overview-stage";

const OverviewDemoBase = () => {
  return (
    <Demo className="h-[26rem]">
      <OverviewStage />
    </Demo>
  );
};

const OverviewDemo = registerComponent("OverviewDemo", OverviewDemoBase);

export { OverviewDemo };
