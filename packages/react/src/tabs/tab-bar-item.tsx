import type { FC } from "react";
import { registerComponent } from "../utils/register-component.util";
import type { ITabBarItem } from "./interface";

const TabBarItemBase: FC<ITabBarItem> = (_props: ITabBarItem): null => {
  return null;
};

const TabBarItem = registerComponent("TabBar.Item", TabBarItemBase);

export { TabBarItem };
