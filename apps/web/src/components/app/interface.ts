import type { FC } from "react";
import type { IDocsLayout } from "@/components/docs-layout/interface";

interface IDocsModule {
  DocsLayout: FC<IDocsLayout>;
}

export { type IDocsModule };
