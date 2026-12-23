import type { ITocItem } from "@/components/flight-path-toc";

interface IDocHeadings {
  entries: Array<ITocItem>;
  activeId: string | null;
  setActiveId: (id: string) => void;
}

interface IDocsToc {
  pathname: string;
}

export { type IDocHeadings, type IDocsToc };
