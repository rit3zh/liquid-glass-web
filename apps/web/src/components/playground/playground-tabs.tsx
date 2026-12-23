import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { TabBar } from "@liquid-glass/react/tabs";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { PLAYGROUND_TABS } from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IPlaygroundTab } from "./interface";

const PlaygroundTabsBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [tab, setTab] = useState<string>("home");
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <TabBar
      value={tab}
      onValueChange={setTab}
      colorScheme={scheme}
      aria-label="Sections"
      className="w-full"
    >
      {PLAYGROUND_TABS.map(
        ({
          value,
          label,
          icon,
          selected,
          size,
        }: IPlaygroundTab): React.JSX.Element => (
          <TabBar.Item
            key={value}
            value={value}
            label={label}
            icon={<SfSymbol svg={icon} className={size} />}
            selectedIcon={<SfSymbol svg={selected} className={size} />}
          />
        ),
      )}
    </TabBar>
  );
};

const PlaygroundTabs = registerComponent("PlaygroundTabs", PlaygroundTabsBase);

export { PlaygroundTabs };
