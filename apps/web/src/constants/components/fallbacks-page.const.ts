import type { ReactNode } from "react";
import type { IPropDefinition } from "@/components/prose/interface";

const FALLBACKS_PAGE_COLUMNS: Array<string> = ["When", "What you see"];

const FALLBACKS_PAGE_ROWS: Array<Array<ReactNode>> = [
  [
    "Before the first frame",
    "The backdrop-filter fallback, for a frame or two",
  ],
  ["No WebGL2", "The fallback, for good"],
  ["Outside a GlassBackdrop", "The fallback: there is nothing to bend"],
  [
    "Reduce transparency is on",
    "A near-opaque frosted surface, and no WebGL canvas",
  ],
  [
    "A media backdrop from another origin, without CORS",
    "The fallback: it can't be read",
  ],
  [
    "The GPU context is lost",
    "The last frame, until a new context takes over within a second",
  ],
];

const FALLBACKS_PAGE_STYLING_IT_PROPS: Array<IPropDefinition> = [
  {
    name: "--glass-blur",
    type: "length",
    description: "The blur, matched to the glass's own.",
  },
  {
    name: "--glass-tint",
    type: "color",
    description: "The tint, when one is given.",
  },
];

export {
  FALLBACKS_PAGE_COLUMNS,
  FALLBACKS_PAGE_ROWS,
  FALLBACKS_PAGE_STYLING_IT_PROPS,
};
