import type { IPropDefinition } from "@/components/prose/interface";

const DOCS_COLOR_SCHEME_PROP: IPropDefinition = {
  name: "colorScheme",
  type: '"light" | "dark" | "auto"',
  default: '"dark"',
  description: (
    <>
      Which appearance to draw. <code>auto</code> follows the system.
    </>
  ),
};

const DOCS_DIV_PROP: IPropDefinition = {
  name: "...props",
  type: "ComponentProps<'div'>",
  description: "Anything a div takes: className, style, ref, event handlers.",
};

export { DOCS_COLOR_SCHEME_PROP, DOCS_DIV_PROP };
