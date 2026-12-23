import { lazy } from "react";
import type { FC, LazyExoticComponent } from "react";
import type { IDocsLayout } from "@/components/docs-layout/interface";
import { loadDocs } from "./utils/app.util";

const LazyDocsLayout: LazyExoticComponent<FC<IDocsLayout>> = lazy(() =>
  loadDocs().then((module) => ({ default: module.DocsLayout })),
);

export { LazyDocsLayout };
