import type { FC } from "react";
import { SliderDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  SLIDER_PAGE_CODE,
  SLIDER_PAGE_PROPS,
} from "@/constants/components/slider-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SliderPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/slider"
      title="Slider"
      lead="Hold the thumb and it swells into a clear lens over the track."
    >
      <SliderDemo />
      <p>
        Pull past either end and the track stretches, then springs back. Arrow
        keys, Page Up and Page Down, Home and End adjust it from the keyboard.
      </p>
      <CodeBlock code={SLIDER_PAGE_CODE} />
      <p>
        <code>onValueChange</code> runs on every move. Save the value in{" "}
        <code>onValueCommit</code>, which runs once when a drag ends or a key
        changes it.
      </p>

      <DocHeading id="props">Props</DocHeading>
      <PropList props={SLIDER_PAGE_PROPS} />
    </DocPage>
  );
};

const SliderPage = registerComponent("SliderPage", SliderPageBase);

export { SliderPage };
