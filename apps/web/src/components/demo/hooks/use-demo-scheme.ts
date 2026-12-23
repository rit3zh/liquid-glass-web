import { useContext } from "react";
import { SchemeContext } from "../context";
import type { TDemoScheme } from "../interface";

function useDemoScheme(): TDemoScheme {
  return useContext(SchemeContext);
}

export { useDemoScheme };
