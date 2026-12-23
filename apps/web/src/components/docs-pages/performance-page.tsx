import type { FC } from "react";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocLink, PropList } from "@/components/prose";
import {
  PERFORMANCE_PAGE_LIVE_CODE,
  PERFORMANCE_PAGE_MEASURING_CODE,
  PERFORMANCE_PAGE_MEASURING_PROPS,
} from "@/constants/components/performance-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PerformancePageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/performance"
      title="Performance"
      lead="One engine draws every glass on the page, and sleeps when nothing moves."
    >
      <DocHeading id="when-it-draws">When it draws</DocHeading>
      <p>
        The engine wakes on scroll, pointer activity, and CSS transitions and
        animations, draws what changed, and goes back to sleep a moment after
        the last of them. A glass whose box, optics and backdrop haven’t changed
        isn’t drawn again.
      </p>
      <p>
        It draws in Motion’s last step of each frame, after Motion has written
        that frame’s styles, so glass that Motion moves is drawn where it is,
        not where it was.
      </p>

      <DocHeading id="live">live</DocHeading>
      <p>
        If glass moves while none of those happen, set <code>live</code> on it:
        its position is then checked on every frame. Leave it off otherwise; it
        keeps the engine awake.
      </p>
      <CodeBlock code={PERFORMANCE_PAGE_LIVE_CODE} />

      <DocHeading id="cheaper-glass">Cheaper glass</DocHeading>
      <ul>
        <li>
          Put neighbouring views in one{" "}
          <DocLink href="/docs/glass-container">GlassContainer</DocLink>: one
          canvas and one draw for all of them.
        </li>
        <li>
          Use <code>{'source="media"'}</code> when the glass sits over one image
          or video. It skips painting the DOM entirely.
        </li>
        <li>
          Keep the DOM under the glass quiet. Every change inside a DOM backdrop
          means painting it again; a ticking clock under a tab bar is a repaint
          a second.
        </li>
        <li>
          Glass draws at most at twice the CSS resolution. Past that it costs
          more and looks the same.
        </li>
      </ul>

      <DocHeading id="measuring">Measuring</DocHeading>
      <p>
        <code>useGlassStats</code> reports what the engine did, twice a second
        while it runs.
      </p>
      <CodeBlock code={PERFORMANCE_PAGE_MEASURING_CODE} />
      <PropList props={PERFORMANCE_PAGE_MEASURING_PROPS} />
    </DocPage>
  );
};

const PerformancePage = registerComponent(
  "PerformancePage",
  PerformancePageBase,
);

export { PerformancePage };
