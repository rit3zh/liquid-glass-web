import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { TabBarStage } from "./tab-bar-stage";

const TabBarDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo plain className="h-[34rem] sm:h-[30rem]">
      <TabBarStage />
    </Demo>
  );
};

const TabBarDemo = registerComponent("TabBarDemo", TabBarDemoBase);

export { TabBarDemo };
