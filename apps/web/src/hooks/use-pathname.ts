import { useSyncExternalStore } from "react";
import { currentPathname, subscribePathname } from "@/utils/router.util";

function usePathname() {
  return useSyncExternalStore(subscribePathname, currentPathname, () => "/");
}

export { usePathname };
