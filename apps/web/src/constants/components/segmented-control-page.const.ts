import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_COLOR_SCHEME_PROP } from "./docs-pages.const";

const SEGMENTED_CONTROL_PAGE_CODE = `import { SegmentedControl } from '@liquid-glass/react/segmented';

const [period, setPeriod] = useState('week');

<SegmentedControl aria-label="Period" value={period} onValueChange={setPeriod}>
  <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
  <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
  <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
</SegmentedControl>`;

const SEGMENTED_CONTROL_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "value",
    type: "string",
    description: "The selected segment's value.",
  },
  {
    name: "onValueChange",
    type: "(value: string) => void",
    description: "Called with the segment chosen.",
  },
  DOCS_COLOR_SCHEME_PROP,
  {
    name: "contentColor",
    type: "string",
    description: "The labels' colour. The scheme's foreground by default.",
  },
  {
    name: "accentColor",
    type: "string",
    description:
      "The selected label's colour. The same as the others by default, as iOS does.",
  },
  {
    name: "height",
    type: "number",
    default: "28",
    description: "Height of the track, CSS px.",
  },
  {
    name: "blur",
    type: "number",
    default: "25",
    description: "Blur of the track's glass, CSS px.",
  },
  {
    name: "refraction",
    type: "number",
    default: "1",
    description: "How strongly the rim bends.",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description: "Ignores presses and keys.",
  },
];

const SEGMENTED_CONTROL_PAGE_ITEM_PROPS: Array<IPropDefinition> = [
  { name: "value", type: "string", description: "Identifies the segment." },
  {
    name: "children",
    type: "ReactNode",
    description: "A label, an icon, or both.",
  },
  {
    name: "label",
    type: "string",
    description:
      "Read by assistive technology when the segment shows only an icon.",
  },
];

export {
  SEGMENTED_CONTROL_PAGE_CODE,
  SEGMENTED_CONTROL_PAGE_ITEM_PROPS,
  SEGMENTED_CONTROL_PAGE_PROPS,
};
