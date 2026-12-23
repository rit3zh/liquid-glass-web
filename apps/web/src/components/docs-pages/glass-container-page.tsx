import type { FC } from "react";
import { GlassContainerDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import {
  CodeBlock,
  DocHeading,
  DocLink,
  DocNote,
  PropList,
} from "@/components/prose";
import {
  GLASS_CONTAINER_PAGE_CODE,
  GLASS_CONTAINER_PAGE_PROPS,
} from "@/constants/components/glass-container-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const GlassContainerPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/glass-container"
      title="GlassContainer"
      lead="Draws the glass views inside it as one material, so they merge and pull apart."
    >
      <GlassContainerDemo />
      <p>
        As SwiftUI’s <code>GlassEffectContainer</code>: every{" "}
        <code>GlassView</code> inside is drawn in one pass. Views closer than{" "}
        <code>spacing</code> flow into each other like liquid; further apart,
        each is its own piece of glass.
      </p>
      <CodeBlock code={GLASS_CONTAINER_PAGE_CODE} />

      <DocHeading id="spacing">Spacing</DocHeading>
      <p>
        <code>spacing</code> is the distance in CSS px at which two views start
        to reach for each other; at half of it they join. With <code>0</code>,
        only shapes that overlap join. Animate the views apart, with{" "}
        <DocLink href="/docs/motion">Motion</DocLink>, and they stretch and
        separate.
      </p>
      <DocNote>
        The glass is drawn under the container’s children. Keep other content
        inside the container out from under its glass.
      </DocNote>

      <DocHeading id="props">Props</DocHeading>
      <PropList props={GLASS_CONTAINER_PAGE_PROPS} />
    </DocPage>
  );
};

const GlassContainerPage = registerComponent(
  "GlassContainerPage",
  GlassContainerPageBase,
);

export { GlassContainerPage };
