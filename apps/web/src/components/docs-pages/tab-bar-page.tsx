import type { FC } from "react";
import { TabBarDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  TAB_BAR_PAGE_CODE,
  TAB_BAR_PAGE_ITEM_PROPS,
  TAB_BAR_PAGE_PROPS,
} from "@/constants/components/tab-bar-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const TabBarPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/tab-bar"
      title="TabBar"
      lead="The iOS tab bar. Press a tab and the selection lifts off the bar as a lens."
    >
      <TabBarDemo />
      <p>
        Tap a tab to choose it, or press the selection and drag it across the
        bar: it travels as a clear lens and lands where you let go. Arrow keys,
        Home and End move between tabs.
      </p>
      <CodeBlock code={TAB_BAR_PAGE_CODE} />
      <DocHeading id="props">Props</DocHeading>
      <PropList props={TAB_BAR_PAGE_PROPS} />

      <DocHeading id="item">TabBar.Item</DocHeading>
      <PropList props={TAB_BAR_PAGE_ITEM_PROPS} />
    </DocPage>
  );
};

const TabBarPage = registerComponent("TabBarPage", TabBarPageBase);

export { TabBarPage };
