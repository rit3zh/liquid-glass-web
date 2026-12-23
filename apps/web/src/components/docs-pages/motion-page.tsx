import type { FC } from "react";
import { MotionDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocLink, DocNote } from "@/components/prose";
import {
  MOTION_PAGE_DRAGGING_CODE,
  MOTION_PAGE_MORPHING_CODE,
} from "@/constants/components/motion-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MotionPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/motion"
      title="Motion"
      lead="Glass as Motion components: animate it, drag it, spring it, and it stays glass."
    >
      <MotionDemo />
      <p>
        <code>MotionGlassView</code> and <code>MotionGlassLens</code> are{" "}
        <code>motion.create()</code> of the two. <code>animate</code>,{" "}
        <code>whileHover</code>, <code>whileTap</code>, <code>drag</code>,{" "}
        <code>layout</code> and the rest all work, and the glass is drawn where
        Motion has put it on that frame.
      </p>

      <DocHeading id="morphing">Morphing</DocHeading>
      <p>
        Glass that enters from behind its neighbour buds off it, and sinks back
        in when it leaves, as with SwiftUI’s <code>glassEffectID</code>. Start
        it at the neighbour’s place with no scale, inside one{" "}
        <DocLink href="/docs/glass-container">GlassContainer</DocLink>.
      </p>
      <CodeBlock code={MOTION_PAGE_MORPHING_CODE} />

      <DocHeading id="dragging">Dragging</DocHeading>
      <p>
        Drag a view inside a{" "}
        <DocLink href="/docs/glass-container">GlassContainer</DocLink> and it
        merges with its neighbours as it nears them. Its shape follows an
        animated <code>borderRadius</code>, too.
      </p>
      <CodeBlock code={MOTION_PAGE_DRAGGING_CODE} />

      <DocNote>
        The engine wakes on scroll, pointer activity, and CSS transitions and
        animations. If glass moves while none of those happen, moved by a timer
        say, set <code>live</code> on it.
      </DocNote>
    </DocPage>
  );
};

const MotionPage = registerComponent("MotionPage", MotionPageBase);

export { MotionPage };
