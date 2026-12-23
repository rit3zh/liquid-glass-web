import { useSyncExternalStore } from "react";
import { currentPathname, subscribePathname } from "@/utils/router.util";

function usePathname() {
  return useSyncExternalStore<string>(
    subscribePathname,
    currentPathname,
    (): string => "/",
  );
}

export { usePathname };
