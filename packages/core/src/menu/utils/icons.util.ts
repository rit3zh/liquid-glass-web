import { MENU_ICON_BUILDERS } from "../../constants/menu-icons.const";
import type { TMenuIconName } from "../interface";

const iconCache: Map<string, Path2D> = new Map<string, Path2D>();

function iconPath(name: TMenuIconName): Path2D {
  let path: Path2D | undefined = iconCache.get(name);
  if (!path) {
    path = new Path2D();
    MENU_ICON_BUILDERS[name](path);
    iconCache.set(name, path);
  }
  return path;
}

function isIconName(name: string): name is TMenuIconName {
  return name in MENU_ICON_BUILDERS;
}

export { iconPath, isIconName };
