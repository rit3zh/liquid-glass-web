import { useSyncExternalStore } from "react";
import { currentBackground, subscribeBackground } from "../utils/demo.util";

function useDemoBackground() {
  return useSyncExternalStore(
    subscribeBackground,
    currentBackground,
    () => true,
  );
}

export { useDemoBackground };
