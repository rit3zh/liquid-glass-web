import type { ReactNode } from "react";
import type { TAnyElement } from "../../utils/interface";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type { ITabBarItem } from "../interface";
import { TabBarItem } from "../tab-bar-item";

function tabsOf(children: ReactNode): Array<ITabBarItem> {
  return flattenChildren(children).flatMap(
    (child: TAnyElement): Array<ITabBarItem> => {
      const tab: ITabBarItem | null = propsOf(child, TabBarItem);
      return tab ? [tab] : [];
    },
  );
}

function nextTabIndex(key: string, selected: number, count: number): number {
  switch (key) {
    case "ArrowRight":
      return (selected + 1 + count) % count;
    case "ArrowLeft":
      return (selected - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return -1;
  }
}

export { nextTabIndex, tabsOf };
