import { useContext } from "react";
import { DocsPageContext } from "../context";

function useDocsPage() {
  return useContext(DocsPageContext) ?? undefined;
}

export { useDocsPage };
