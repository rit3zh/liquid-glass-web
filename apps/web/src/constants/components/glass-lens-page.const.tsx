import { DocLink } from "@/components/prose/doc-link";
import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_DIV_PROP } from "./docs-pages.const";

const GLASS_LENS_PAGE_CODE = `<GlassLens variant="loupe" className="size-40 rounded-full" />

<GlassLens
  variant="regular"
  optics={{ blur: 8, dispersion: 0.4 }}
  className="h-24 w-64 rounded-3xl"
/>`;

const GLASS_LENS_PAGE_OPTICS_CODE = `const zoom = useSpring(1.25);

<GlassLens
  variant="loupe"
  optics={{ zoom }}
  onPointerDown={() => zoom.set(1.6)}
  onPointerUp={() => zoom.set(1.25)}
  className="size-40 rounded-full"
/>`;

const GLASS_LENS_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "variant",
    type: '"regular" | "clear" | "loupe"',
    default: '"regular"',
    description: "The optics to start from.",
  },
  {
    name: "optics",
    type: "TGlassOpticsInput",
    description: "Overrides on top of the variant. Each may be a MotionValue.",
  },
  {
    name: "live",
    type: "boolean",
    default: "false",
    description: (
      <>
        Watch the lens’s position on every frame. See{" "}
        <DocLink href="/docs/performance">Performance</DocLink>.
      </>
    ),
  },
  DOCS_DIV_PROP,
];

export {
  GLASS_LENS_PAGE_CODE,
  GLASS_LENS_PAGE_OPTICS_CODE,
  GLASS_LENS_PAGE_PROPS,
};
