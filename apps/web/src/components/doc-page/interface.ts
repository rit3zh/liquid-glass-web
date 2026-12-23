import type { ReactNode } from "react";

interface IDocPage {
  href: string;
  title: string;
  lead: string;
  children: ReactNode;
}

export { type IDocPage };
