import { lazy } from "react";
import { loadDocs } from "./utils/app.util";

const LazyDocsLayout = lazy(() =>
  loadDocs().then((module) => ({ default: module.DocsLayout })),
);

export { LazyDocsLayout };
