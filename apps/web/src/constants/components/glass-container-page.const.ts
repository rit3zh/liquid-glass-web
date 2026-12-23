import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_DIV_PROP } from "./docs-pages.const";

const GLASS_CONTAINER_PAGE_CODE = `<GlassContainer spacing={24} className="flex gap-2">
  <GlassView className="size-12" />
  <GlassView className="size-12" />
  <GlassView className="size-12" />
</GlassContainer>`;

const GLASS_CONTAINER_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "spacing",
    type: "number",
    default: "20",
    description: "How close, in CSS px, two views must come before they merge.",
  },
  DOCS_DIV_PROP,
];

export { GLASS_CONTAINER_PAGE_CODE, GLASS_CONTAINER_PAGE_PROPS };
