import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MenuStage } from "./menu-stage";

const MenuDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo>
      <MenuStage />
    </Demo>
  );
};

const MenuDemo = registerComponent("MenuDemo", MenuDemoBase);

export { MenuDemo };
