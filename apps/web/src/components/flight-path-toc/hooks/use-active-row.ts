import { useEffect, useState } from "react";
import type { IActiveRow, IActiveRowOptions, ITocItem } from "../interface";

function useActiveRow({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  enableScrollSpy,
  reducedMotion,
}: IActiveRowOptions): IActiveRow {
  const [internalActiveId, setInternalActiveId] = useState<string | undefined>(
    defaultActiveId,
  );
  const currentActiveId: string | undefined = activeId ?? internalActiveId;
  const activeIndex: number = Math.max(
    0,
    items.findIndex((item: ITocItem): boolean => item.id === currentActiveId),
  );

  useEffect(() => {
    if (!enableScrollSpy) {
      return;
    }

    const observer: IntersectionObserver = new IntersectionObserver(
      (entries: Array<IntersectionObserverEntry>) => {
        const [topmost]: Array<IntersectionObserverEntry> = entries
          .filter(
            (entry: IntersectionObserverEntry): boolean => entry.isIntersecting,
          )
          .sort(
            (
              a: IntersectionObserverEntry,
              b: IntersectionObserverEntry,
            ): number => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        const item: ITocItem | undefined = items.find(
          ({ id }: ITocItem): boolean => id === topmost?.target.id,
        );
        if (!item) {
          return;
        }
        setInternalActiveId(item.id);
        onSelect?.(item.id, item);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );

    for (const item of items) {
      const element: HTMLElement | null = document.getElementById(item.id);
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
