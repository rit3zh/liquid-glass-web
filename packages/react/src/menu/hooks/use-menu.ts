import { useContext } from "react";
import { MenuContext } from "../context";
import type { IMenuContext } from "../interface";

function useMenu(part: string): IMenuContext {
  const menu: IMenuContext | null = useContext(MenuContext);
  if (!menu) {
    throw new Error(`${part} must be inside a <Menu>`);
  }
  return menu;
}

export { useMenu };
