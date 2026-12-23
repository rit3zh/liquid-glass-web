import { createContext } from "react";
import type { Context } from "react";
import type { IMenuContext } from "./interface";

const MenuContext: Context<IMenuContext | null> =
  createContext<IMenuContext | null>(null);

const TriggerContext: Context<boolean> = createContext(false);

export { MenuContext, TriggerContext };
