import { useSyncExternalStore } from "react";
import { currentBackground, subscribeBackground } from "../utils/demo.util";

function useDemoBackground(): boolean {
  return useSyncExternalStore<boolean>(
    subscribeBackground,
    currentBackground,
    (): boolean => true,
  );
}

export { useDemoBackground };
