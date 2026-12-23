import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_COLOR_SCHEME_PROP } from "./docs-pages.const";

const SWITCH_PAGE_CODE = `import { Switch } from '@liquid-glass/react/switch';

const [shuffle, setShuffle] = useState(true);

<Switch aria-label="Shuffle" checked={shuffle} onCheckedChange={setShuffle} />`;

const SWITCH_PAGE_PROPS: Array<IPropDefinition> = [
  { name: "checked", type: "boolean", description: "Whether it is on." },
  {
    name: "onCheckedChange",
    type: "(checked: boolean) => void",
    description: "Called when it is toggled.",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description: "Ignores input.",
  },
  DOCS_COLOR_SCHEME_PROP,
  {
    name: "onColor",
    type: "string",
    description: "The track when on. System green by default.",
  },
  { name: "offColor", type: "string", description: "The track when off." },
  {
    name: "thumbColor",
    type: "string",
    description: "The thumb at rest. White by default.",
  },
];

export { SWITCH_PAGE_CODE, SWITCH_PAGE_PROPS };
