import { createContext } from "react";
import type { Context } from "react";
import type { TDemoElementRef, TDemoScheme } from "./interface";

const SchemeContext: Context<TDemoScheme> = createContext<TDemoScheme>("dark");

const StageContext: Context<TDemoElementRef | null> =
  createContext<TDemoElementRef | null>(null);

const DocsPageContext: Context<TDemoElementRef | null> =
  createContext<TDemoElementRef | null>(null);

export { DocsPageContext, SchemeContext, StageContext };
