import { useContext } from "react";
import { StageContext } from "../context";
import type { TDemoElementRef } from "../interface";

function useDemoStage(): TDemoElementRef | undefined {
  return useContext(StageContext) ?? undefined;
}

export { useDemoStage };
