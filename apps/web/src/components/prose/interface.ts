import type { ReactNode } from "react";

interface IDocHeading {
  id: string;
  children: ReactNode;
}

interface IDocLink {
  href: string;
  children: ReactNode;
}

interface IDrawnCheck {
  shown: boolean;
}

interface ICopyButton {
  value: string;
  className?: string;
}

interface ICodeTabs {
  tabs: Array<ICodeTab>;
}

interface IInstallTabs {
  packages: string;
}

interface IDocTable {
  columns: Array<string>;
  rows: Array<Array<ReactNode>>;
}

interface IDocNote {
  children: ReactNode;
}

interface IPropList {
  props: Array<IPropDefinition>;
}

interface ICopy {
  copied: boolean;
  copy: () => Promise<void>;
}

interface ICodeBlock {
  code: string;
  lang?: "tsx" | "sh" | "css";
  filename?: string;
}

interface ICodeTab {
  label: string;
  code: string;
}

interface IPropDefinition {
  name: string;
  type: string;
  default?: string;
  description: ReactNode;
}

export {
  type ICodeBlock,
  type ICodeTab,
  type ICodeTabs,
  type ICopy,
  type ICopyButton,
  type IDocHeading,
  type IDocLink,
  type IDocNote,
  type IDocTable,
  type IDrawnCheck,
  type IInstallTabs,
  type IPropDefinition,
  type IPropList,
};
