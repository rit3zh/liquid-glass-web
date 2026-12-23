import type { FC } from "react";
import { OpticsDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import {
  CodeBlock,
  DocHeading,
  DocLink,
  DocNote,
  PropList,
} from "@/components/prose";
import {
  OPTICS_PAGE_CODE,
  OPTICS_PAGE_EDGE_PROPS,
  OPTICS_PAGE_RADIAL_PROPS,
  OPTICS_PAGE_SHARED_PROPS,
} from "@/constants/components/optics-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const OpticsPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/optics"
      title="Optics"
      lead="Every number that decides how a lens looks. Lengths are CSS px."
    >
      <OpticsDemo />
      <p>
        Regular, clear and loupe, left to right. Each variant is a full set of
        these numbers, and a{" "}
        <DocLink href="/docs/glass-lens">GlassLens</DocLink> takes any of them
        in <code>optics</code>, as plain values or motion values.
      </p>
      <CodeBlock code={OPTICS_PAGE_CODE} />

      <DocHeading id="models">Two models</DocHeading>
      <p>
        <strong>radial</strong>, used by regular and clear, sees the middle one
        to one and draws the interior out to the rim. Each pixel reads the
        backdrop at <code>centre + (p − centre) · f(x)^power</code>, where{" "}
        <code>f(x) = 1 − b · (c·e)^(−d·x − a)</code> and <code>x</code> is the
        distance inside the edge in half sizes.
      </p>
      <p>
        <strong>edge</strong>, used by the loupe, magnifies the whole view by{" "}
        <code>zoom</code>, and the rim pulls the backdrop inward along its
        normal, split into a spectrum.
      </p>

      <DocHeading id="shared">Shared</DocHeading>
      <PropList props={OPTICS_PAGE_SHARED_PROPS} />

      <DocHeading id="radial">Radial</DocHeading>
      <PropList props={OPTICS_PAGE_RADIAL_PROPS} />

      <DocHeading id="edge">Edge</DocHeading>
      <PropList props={OPTICS_PAGE_EDGE_PROPS} />
      <DocNote>
        Defaults read regular / clear / loupe where they differ, and the edge
        numbers are the loupe’s.
      </DocNote>
    </DocPage>
  );
};

const OpticsPage = registerComponent("OpticsPage", OpticsPageBase);

export { OpticsPage };
