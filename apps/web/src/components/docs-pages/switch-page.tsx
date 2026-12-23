import type { FC } from "react";
import { SwitchDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  SWITCH_PAGE_CODE,
  SWITCH_PAGE_PROPS,
} from "@/constants/components/switch-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SwitchPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/switch"
      title="Switch"
      lead="A toggle whose thumb lifts into a clear lens as it crosses."
    >
      <SwitchDemo />
      <p>
        Tap it and the thumb turns to glass on its way across. Hold it and drag
        to slide the thumb by hand. Space and Enter toggle it.
      </p>
      <CodeBlock code={SWITCH_PAGE_CODE} />
      <p>
        It renders a <code>{"<button>"}</code>: give it an{" "}
        <code>aria-label</code>, or put it in a <code>{"<label>"}</code> with
        its text.
      </p>

      <DocHeading id="props">Props</DocHeading>
      <PropList props={SWITCH_PAGE_PROPS} />
    </DocPage>
  );
};

const SwitchPage = registerComponent("SwitchPage", SwitchPageBase);

export { SwitchPage };
