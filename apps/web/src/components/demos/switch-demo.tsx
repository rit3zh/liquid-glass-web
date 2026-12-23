import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SwitchStage } from "./switch-stage";

const SwitchDemoBase = () => {
  return (
    <Demo>
      <SwitchStage />
    </Demo>
  );
};

const SwitchDemo = registerComponent("SwitchDemo", SwitchDemoBase);

export { SwitchDemo };
