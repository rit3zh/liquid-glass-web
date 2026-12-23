import type { ComponentProps, ReactNode } from "react";
import type { TTabBarColorScheme } from "@liquid-glass/core/tabs";

interface ITabBarItem {
  value: string;
  label: string;
  icon: ReactNode;
  selectedIcon?: ReactNode;
}

interface ITabBar extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  colorScheme?: TTabBarColorScheme;
  accentColor?: string;
  contentColor?: string;
  showLabels?: boolean;
  blur?: number;
  refraction?: number;
  children?: ReactNode;
}

export { type ITabBar, type ITabBarItem };
