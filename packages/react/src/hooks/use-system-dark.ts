import { useSyncExternalStore } from "react";
import {
  isSystemDark,
  subscribeDarkScheme,
} from "@liquid-glass/core/utils/media-query";

function useSystemDark() {
  return useSyncExternalStore<boolean>(
    subscribeDarkScheme,
    isSystemDark,
    (): boolean => true,
  );
}

export { useSystemDark };
