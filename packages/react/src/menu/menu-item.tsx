import type { FC } from "react";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import type { IMenuItem } from "./interface";
import { MenuItemIcon } from "./menu-item-icon";
import { MenuItemSubtitle } from "./menu-item-subtitle";
import { MenuItemTitle } from "./menu-item-title";

const MenuItemBase: FC<IMenuItem> = (_props: IMenuItem): null => {
  return null;
};

const MenuItem = createCompoundComponent("Menu.Item", MenuItemBase, {
  Icon: MenuItemIcon,
  Title: MenuItemTitle,
  Subtitle: MenuItemSubtitle,
});

export { MenuItem };
