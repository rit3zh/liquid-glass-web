import type { FC } from "react";
import { GlassLensDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocLink, PropList } from "@/components/prose";
import {
  GLASS_LENS_PAGE_CODE,
  GLASS_LENS_PAGE_OPTICS_CODE,
  GLASS_LENS_PAGE_PROPS,
} from "@/constants/components/glass-lens-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const GlassLensPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/glass-lens"
      title="GlassLens"
      lead="A standalone lens with every optic exposed. One of its variants is a loupe."
    >
      <GlassLensDemo />
      <p>
        Where <code>GlassView</code> is the material, <code>GlassLens</code> is
        the optics bench. It takes a variant and any overrides on top of it, and
        its shape is its box and its <code>border-radius</code>.
      </p>
      <CodeBlock code={GLASS_LENS_PAGE_CODE} />

      <DocHeading id="variants">Variants</DocHeading>
      <p>
        <strong>regular</strong> refracts radially: the middle is seen one to
        one and the interior is drawn out toward the rim, with blur and a little
        grain.
      </p>
      <p>
        <strong>clear</strong> is the same refraction with no blur or grain.
      </p>
      <p>
        <strong>loupe</strong> magnifies the whole view by 1.25, pulls the
        backdrop inward along the rim, splits it into a faint spectrum, and
        lights a hairline at the edge. Its numbers are given for glass 220 px
        tall and scale with its size.
      </p>

      <DocHeading id="optics">Optics</DocHeading>
      <p>
        Pass <code>optics</code> to change any number of the variant. Each one
        may be a plain value or a <code>MotionValue</code>, and the lens follows
        a motion value without re-rendering. The full list is on the{" "}
        <DocLink href="/docs/optics">Optics</DocLink> page.
      </p>
      <CodeBlock code={GLASS_LENS_PAGE_OPTICS_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <PropList props={GLASS_LENS_PAGE_PROPS} />
    </DocPage>
  );
};

const GlassLensPage = registerComponent("GlassLensPage", GlassLensPageBase);

export { GlassLensPage };
