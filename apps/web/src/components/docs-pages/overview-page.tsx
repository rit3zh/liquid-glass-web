import type { FC } from "react";
import { OverviewDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocTable } from "@/components/prose";
import {
  OVERVIEW_PAGE_COLUMNS,
  OVERVIEW_PAGE_CONTROL_COLUMNS,
  OVERVIEW_PAGE_CONTROL_ROWS,
  OVERVIEW_PAGE_QUICK_LOOK_CODE,
  OVERVIEW_PAGE_ROWS,
} from "@/constants/components/overview-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const OverviewPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs"
      title="Overview"
      lead="Liquid Glass for React. Real refraction, drawn with WebGL2 over the page itself."
    >
      <OverviewDemo />
      <DocTable columns={OVERVIEW_PAGE_COLUMNS} rows={OVERVIEW_PAGE_ROWS} />
      <DocTable
        columns={OVERVIEW_PAGE_CONTROL_COLUMNS}
        rows={OVERVIEW_PAGE_CONTROL_ROWS}
      />

      <DocHeading id="quick-look">Quick look</DocHeading>
      <p>A glass button over a picture:</p>
      <CodeBlock filename="cover.tsx" code={OVERVIEW_PAGE_QUICK_LOOK_CODE} />
      <p>
        Every glass needs a <code>GlassBackdrop</code> somewhere above it. It
        doesn’t have to be the direct parent: one around the whole app is
        enough.
      </p>
    </DocPage>
  );
};

const OverviewPage = registerComponent("OverviewPage", OverviewPageBase);

export { OverviewPage };
