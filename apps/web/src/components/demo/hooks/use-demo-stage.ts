import { useContext } from "react";
import { StageContext } from "../context";

function useDemoStage() {
  return useContext(StageContext) ?? undefined;
}

export { useDemoStage };
