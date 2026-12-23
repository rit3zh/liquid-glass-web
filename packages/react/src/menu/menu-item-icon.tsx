import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { IMenuItemIcon } from "./interface";

const MenuItemIconBase: FC<IMenuItemIcon> = (_props: IMenuItemIcon): null => {
  return null;
};

const MenuItemIcon = registerComponent("Menu.Item.Icon", MenuItemIconBase);

export { MenuItemIcon };
