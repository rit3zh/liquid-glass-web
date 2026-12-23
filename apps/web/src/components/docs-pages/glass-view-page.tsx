import type { FC } from "react";
import { GlassViewDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocNote, PropList } from "@/components/prose";
import {
  GLASS_VIEW_PAGE_CODE,
  GLASS_VIEW_PAGE_INTERACTIVE_CODE,
  GLASS_VIEW_PAGE_PROPS,
} from "@/constants/components/glass-view-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const GlassViewPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/glass-view"
      title="GlassView"
      lead="A piece of Liquid Glass, as SwiftUI's glassEffect(). Its shape is its CSS box."
    >
      <GlassViewDemo />
      <p>
        A <code>GlassView</code> is a capsule unless you give it another{" "}
        <code>rounded-*</code>. Its children sit on the glass, so a button
        inside it is a glass button.
      </p>
      <CodeBlock code={GLASS_VIEW_PAGE_CODE} />

      <DocHeading id="materials">Materials</DocHeading>
      <p>
        <strong>regular</strong> is frosted, in a light or dark tone that
        content reads on. Small glass keeps a little of the detail behind it;
        large glass is all frost and casts a shadow. Use it for controls and
        chrome.
      </p>
      <p>
        <strong>clear</strong> is see-through, for glass over photos and video,
        where the picture is the point.
      </p>
      <p>
        <strong>none</strong> is no glass. Change to and from it, and the glass
        fades away and back.
      </p>

      <DocHeading id="interactive">Touch</DocHeading>
      <p>
        <code>interactive</code> glass answers a finger as it does on iOS: it
        swells, light pools under the finger, it stretches after a finger that
        pulls away, and it springs back. Small controls move most; a large panel
        barely does.
      </p>
      <CodeBlock code={GLASS_VIEW_PAGE_INTERACTIVE_CODE} />

      <DocHeading id="tint">Tint</DocHeading>
      <p>
        <code>tint</code> colours the glass the way SwiftUI’s{" "}
        <code>.tint(_:)</code> does. Any CSS colour works, and its alpha sets
        how strongly it shows: <code>#0A84FF</code> is a full tint,{" "}
        <code>rgb(10 132 255 / 0.4)</code> a light one.
      </p>

      <DocNote>
        Don’t give glass <code>overflow: hidden</code>. Its rim and shadow are
        drawn a little past its edges.
      </DocNote>

      <DocHeading id="props">Props</DocHeading>
      <PropList props={GLASS_VIEW_PAGE_PROPS} />
    </DocPage>
  );
};

const GlassViewPage = registerComponent("GlassViewPage", GlassViewPageBase);

export { GlassViewPage };
