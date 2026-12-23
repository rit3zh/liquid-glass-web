import { useEffect, useState } from "react";
import type { IActiveRowOptions, ITocItem } from "../interface";

function useActiveRow({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  enableScrollSpy,
  reducedMotion,
}: IActiveRowOptions) {
  const [internalActiveId, setInternalActiveId] = useState<string | undefined>(
    defaultActiveId,
  );
  const currentActiveId = activeId ?? internalActiveId;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === currentActiveId),
  );

  useEffect(() => {
    if (!enableScrollSpy) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [topmost] = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const item = items.find(({ id }) => id === topmost?.target.id);
        if (!item) {
          return;
        }
        setInternalActiveId(item.id);
        onSelect?.(item.id, item);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );

    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) {
        observer.observe(element);
      }
    }
    return () => observer.disconnect();
  }, [enableScrollSpy, items, onSelect]);

  const select = (item: ITocItem) => {
    setInternalActiveId(item.id);
    onSelect?.(item.id, item);
    if (enableScrollSpy) {
      document.getElementById(item.id)?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return { currentActiveId, activeIndex, select };
}

export { useActiveRow };
