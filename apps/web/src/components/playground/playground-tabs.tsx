import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { TabBar } from "@liquid-glass/react/tabs";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { PLAYGROUND_TABS } from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundTabsBase = () => {
  const [tab, setTab] = useState("home");
  const scheme = useDemoScheme();
  return (
    <TabBar
      value={tab}
      onValueChange={setTab}
      colorScheme={scheme}
      aria-label="Sections"
      className="w-full"
    >
      {PLAYGROUND_TABS.map(({ value, label, icon, selected, size }) => (
        <TabBar.Item
          key={value}
          value={value}
          label={label}
          icon={<SfSymbol svg={icon} className={size} />}
          selectedIcon={<SfSymbol svg={selected} className={size} />}
        />
      ))}
    </TabBar>
  );
};

const PlaygroundTabs = registerComponent("PlaygroundTabs", PlaygroundTabsBase);

export { PlaygroundTabs };
