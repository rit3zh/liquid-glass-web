import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SwitchStage } from "./switch-stage";

const SwitchDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo>
      <SwitchStage />
    </Demo>
  );
};

const SwitchDemo = registerComponent("SwitchDemo", SwitchDemoBase);

export { SwitchDemo };
