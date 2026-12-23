import { useContext } from "react";
import { SchemeContext } from "../context";

function useDemoScheme() {
  return useContext(SchemeContext);
}

export { useDemoScheme };
