import { useSyncExternalStore } from "react";
import type { TTheme } from "@/utils/interface";
import { currentTheme, subscribeTheme } from "@/utils/theme.util";

function useTheme() {
  return useSyncExternalStore<TTheme>(
    subscribeTheme,
    currentTheme,
    () => "light",
  );
}

export { useTheme };
