import { createContext } from "react";
import type { TDemoElementRef, TDemoScheme } from "./interface";

const SchemeContext = createContext<TDemoScheme>("dark");
const StageContext = createContext<TDemoElementRef | null>(null);
const DocsPageContext = createContext<TDemoElementRef | null>(null);

export { DocsPageContext, SchemeContext, StageContext };
