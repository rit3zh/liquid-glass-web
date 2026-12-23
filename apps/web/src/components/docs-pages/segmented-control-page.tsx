import type { FC } from "react";
import { SegmentedDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  SEGMENTED_CONTROL_PAGE_CODE,
  SEGMENTED_CONTROL_PAGE_ITEM_PROPS,
  SEGMENTED_CONTROL_PAGE_PROPS,
} from "@/constants/components/segmented-control-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SegmentedControlPageBase: FC = (): React.ReactNode &
  React.JSX.Element => {
  return (
    <DocPage
      href="/docs/segmented-control"
      title="SegmentedControl"
      lead="A segmented picker whose selection is a piece of glass you can slide."
    >
      <SegmentedDemo />
      <p>
        Tap a segment and the selection slides to it. Hold it and it lifts into
        a lens; drag it across the segments and let go to choose. Arrow keys,
        Home and End move the selection.
      </p>
      <CodeBlock code={SEGMENTED_CONTROL_PAGE_CODE} />
      <p>
        Segments share the width equally. Give the control <code>w-full</code>{" "}
        to fill its row; left alone, each segment is as wide as the longest
        label.
      </p>

      <DocHeading id="props">Props</DocHeading>
      <PropList props={SEGMENTED_CONTROL_PAGE_PROPS} />

      <DocHeading id="item">SegmentedControl.Item</DocHeading>
      <PropList props={SEGMENTED_CONTROL_PAGE_ITEM_PROPS} />
    </DocPage>
  );
};

const SegmentedControlPage = registerComponent(
  "SegmentedControlPage",
  SegmentedControlPageBase,
);

export { SegmentedControlPage };
