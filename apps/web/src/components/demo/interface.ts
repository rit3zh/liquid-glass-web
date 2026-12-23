import type { ComponentProps, ReactNode, RefObject } from "react";

type TDemoScheme = "light" | "dark";

type TDemoElementRef = RefObject<HTMLDivElement | null>;

interface IDemo extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  plain?: boolean;
}

export { type IDemo, type TDemoElementRef, type TDemoScheme };
