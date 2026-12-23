import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_DIV_PROP } from "./docs-pages.const";

const GLASS_VIEW_PAGE_CODE = `<GlassView className="grid size-12 place-items-center">
  <Heart className="size-5" />
</GlassView>

<GlassView tint="#0A84FF" className="px-6 py-3 font-semibold">
  Continue
</GlassView>

<GlassView variant="clear" className="size-14 rounded-2xl" />`;

const GLASS_VIEW_PAGE_INTERACTIVE_CODE = `<GlassView interactive className="px-7 py-4">
  <button type="button">Continue</button>
</GlassView>`;

const GLASS_VIEW_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "variant",
    type: '"regular" | "clear" | "none"',
    default: '"regular"',
    description: "Frosted, see-through, or no glass.",
  },
  {
    name: "interactive",
    type: "boolean",
    default: "false",
    description: "Swell, stretch and light up under a finger.",
  },
  {
    name: "colorScheme",
    type: '"auto" | "light" | "dark"',
    default: '"auto"',
    description:
      "The tone of regular glass. Auto follows the CSS color-scheme around it.",
  },
  {
    name: "tint",
    type: "string",
    description: "A CSS colour for the glass. Its alpha sets how strongly.",
  },
  {
    name: "blur",
    type: "number",
    default: "25 / 1.5",
    description: "Frost radius in CSS px: 25 for regular, 1.5 for clear.",
  },
  {
    name: "refraction",
    type: "number",
    default: "1",
    description: "How strongly the rim bends what is behind it.",
  },
  DOCS_DIV_PROP,
];

export {
  GLASS_VIEW_PAGE_CODE,
  GLASS_VIEW_PAGE_INTERACTIVE_CODE,
  GLASS_VIEW_PAGE_PROPS,
};
