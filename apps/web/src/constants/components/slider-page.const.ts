import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_COLOR_SCHEME_PROP } from "./docs-pages.const";

const SLIDER_PAGE_CODE = `import { Slider } from '@liquid-glass/react/slider';

const [volume, setVolume] = useState(0.4);

<Slider
  aria-label="Volume"
  value={volume}
  onValueChange={setVolume}
  valueText={(v) => \`\${Math.round(v * 100)} percent\`}
  minimumIcon={<Volume className="size-5" />}
  maximumIcon={<Volume2 className="size-5" />}
/>`;

const SLIDER_PAGE_PROPS: Array<IPropDefinition> = [
  { name: "value", type: "number", description: "The current value." },
  {
    name: "onValueChange",
    type: "(value: number) => void",
    description: "Called on every change.",
  },
  {
    name: "onValueCommit",
    type: "(value: number) => void",
    description: "Called when a drag ends or a key changes the value.",
  },
  {
    name: "min",
    type: "number",
    default: "0",
    description: "The lowest value.",
  },
  {
    name: "max",
    type: "number",
    default: "1",
    description: "The highest value.",
  },
  {
    name: "step",
    type: "number",
    default: "0",
    description: "Values snap to multiples of it. 0 is continuous.",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description: "Ignores input.",
  },
  DOCS_COLOR_SCHEME_PROP,
  {
    name: "fillColor",
    type: "string",
    description: "The filled part of the track. System blue by default.",
  },
  { name: "trackColor", type: "string", description: "The rest of the track." },
  {
    name: "thumbColor",
    type: "string",
    description: "The thumb at rest. White by default.",
  },
  {
    name: "minimumIcon / maximumIcon",
    type: "ReactNode",
    description: "Symbols at either end, such as a quiet and a loud speaker.",
  },
  {
    name: "valueText",
    type: "(value: number) => string",
    description:
      'Read by assistive technology for the value, such as "40 percent".',
  },
];

export { SLIDER_PAGE_CODE, SLIDER_PAGE_PROPS };
