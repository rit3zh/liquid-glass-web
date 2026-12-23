import type { IDocsModule } from "../interface";

function loadDocs(): Promise<IDocsModule> {
  return import("@/components/docs-layout");
}

export { loadDocs };
