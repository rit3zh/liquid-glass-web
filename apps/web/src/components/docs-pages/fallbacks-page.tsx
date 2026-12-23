import type { FC } from "react";
import { DocPage } from "@/components/doc-page";
import { DocHeading, DocLink, DocTable, PropList } from "@/components/prose";
import {
  FALLBACKS_PAGE_COLUMNS,
  FALLBACKS_PAGE_ROWS,
  FALLBACKS_PAGE_STYLING_IT_PROPS,
} from "@/constants/components/fallbacks-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const FallbacksPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/fallbacks"
      title="Fallbacks"
      lead="Where the glass can't be drawn, it still looks like glass."
    >
      <p>
        Every glass starts out styled with <code>backdrop-filter</code>, and
        switches to the WebGL drawing once its first frame is ready. Where that
        can’t happen, it stays on the fallback.
      </p>
      <DocTable columns={FALLBACKS_PAGE_COLUMNS} rows={FALLBACKS_PAGE_ROWS} />

      <DocHeading id="styling-it">Styling it</DocHeading>
      <p>
        Glass carries <code>data-glass-view</code>, and{" "}
        <code>{'data-glass-mode="gl"'}</code> once it is drawn with WebGL.
        Target the rest to style the fallback; the snippet on the{" "}
        <DocLink href="/docs/getting-started#styles">Getting Started</DocLink>{" "}
        page is a good start. It reads two variables the components set:
      </p>
      <PropList props={FALLBACKS_PAGE_STYLING_IT_PROPS} />

      <DocHeading id="accessibility">Accessibility</DocHeading>
      <ul>
        <li>
          With <strong>Reduce transparency</strong> on, the stylesheet hides the
          glass canvases and puts content on a nearly solid surface, so it stays
          legible.
        </li>
        <li>
          The canvases are <code>aria-hidden</code> and ignore the pointer. What
          sits on the glass is ordinary DOM: buttons stay buttons.
        </li>
        <li>
          The controls are keyboard operable and carry their roles. Give each an{" "}
          <code>aria-label</code> where its text doesn’t say what it is.
        </li>
      </ul>
    </DocPage>
  );
};

const FallbacksPage = registerComponent("FallbacksPage", FallbacksPageBase);

export { FallbacksPage };
