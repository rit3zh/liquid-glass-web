import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { OverviewStage } from "./overview-stage";

const OverviewDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo className="h-[26rem]">
      <OverviewStage />
    </Demo>
  );
};

const OverviewDemo = registerComponent("OverviewDemo", OverviewDemoBase);

export { OverviewDemo };
