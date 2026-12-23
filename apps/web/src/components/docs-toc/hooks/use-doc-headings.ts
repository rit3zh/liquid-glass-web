import { useEffect, useState } from "react";
import type { ITocItem } from "@/components/flight-path-toc";
import type { IDocHeadings } from "../interface";
import { activeHeadingId, tocItems } from "../utils/docs-toc.util";

function useDocHeadings(pathname: string): IDocHeadings {
  const [entries, setEntries] = useState<Array<ITocItem>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    let trackFrame: number = 0;
    const readFrame: number = requestAnimationFrame(() => {
      setEntries(tocItems());
      setActiveId(activeHeadingId());
    });
    const onScroll = () => {
      cancelAnimationFrame(trackFrame);
      trackFrame = requestAnimationFrame(() => setActiveId(activeHeadingId()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(readFrame);
      cancelAnimationFrame(trackFrame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return { entries, activeId, setActiveId };
}

export { useDocHeadings };
