import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { IMenuText } from "./interface";

const MenuItemTitleBase: FC<IMenuText> = (_props: IMenuText): null => {
  return null;
};

const MenuItemTitle = registerComponent("Menu.Item.Title", MenuItemTitleBase);

export { MenuItemTitle };
