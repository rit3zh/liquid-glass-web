import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { IMenuContent } from "./interface";

const MenuContentBase: FC<IMenuContent> = (_props: IMenuContent): null => {
  return null;
};

const MenuContent = registerComponent("Menu.Content", MenuContentBase);

export { MenuContent };
