import { useEffect, useState } from "react";
import { DOCS_DRAWER_DESKTOP } from "@/constants/components/docs-drawer.const";
import { subscribePathname } from "@/utils/router.util";

function useDrawerOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    const desktop = window.matchMedia(DOCS_DRAWER_DESKTOP);
    const unsubscribe = subscribePathname(close);
    desktop.addEventListener("change", close);
    return () => {
      unsubscribe();
      desktop.removeEventListener("change", close);
    };
  }, []);

  return { open, setOpen };
}

export { useDrawerOpen };
