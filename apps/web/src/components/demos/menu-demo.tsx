import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MenuStage } from "./menu-stage";

const MenuDemoBase = () => {
  return (
    <Demo>
      <MenuStage />
    </Demo>
  );
};

const MenuDemo = registerComponent("MenuDemo", MenuDemoBase);

export { MenuDemo };
