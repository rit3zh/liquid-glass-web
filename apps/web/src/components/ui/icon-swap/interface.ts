import type { ReactNode } from "react";

interface IIconSwap {
  swapped: boolean;
  from: ReactNode;
  to: ReactNode;
  turn?: boolean;
}

export { type IIconSwap };
