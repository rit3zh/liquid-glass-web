import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { IMenuText } from "./interface";

const MenuItemSubtitleBase: FC<IMenuText> = (_props: IMenuText): null => {
  return null;
};

const MenuItemSubtitle = registerComponent(
  "Menu.Item.Subtitle",
  MenuItemSubtitleBase,
);

export { MenuItemSubtitle };
