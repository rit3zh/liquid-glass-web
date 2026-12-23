import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";

const MenuSeparatorBase: FC = (): null => {
  return null;
};

const MenuSeparator = registerComponent("Menu.Separator", MenuSeparatorBase);

export { MenuSeparator };
