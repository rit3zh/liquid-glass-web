import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { IMenuText } from "./interface";

const MenuLabelBase: FC<IMenuText> = (_props: IMenuText): null => {
  return null;
};

const MenuLabel = registerComponent("Menu.Label", MenuLabelBase);

export { MenuLabel };
