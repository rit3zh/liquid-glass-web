import { useContext } from "react";
import { DocsPageContext } from "../context";
import type { TDemoElementRef } from "../interface";

function useDocsPage(): TDemoElementRef | undefined {
  return useContext(DocsPageContext) ?? undefined;
}

export { useDocsPage };
