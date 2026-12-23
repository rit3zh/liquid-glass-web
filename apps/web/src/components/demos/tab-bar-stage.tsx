import { useState } from "react";
import type { FC } from "react";
import { AppList } from "@/components/app-list";
import type { TAppTab } from "@/components/app-list";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { GlassBackdrop } from "@liquid-glass/react";
import { TabBar } from "@liquid-glass/react/tabs";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  DEMOS_TAB_SIZES,
  DEMOS_TABS,
} from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDemoTab } from "./interface";

const TabBarStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [tab, setTab] = useState<TAppTab>("home");
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <div
      data-glass-ignore=""
      className="absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <GlassBackdrop className="relative h-full bg-surface">
        <AppList
          tab={tab}
          label={
            DEMOS_TABS.find((t: IDemoTab): boolean => t.value === tab)?.label ??
            ""
          }
        />
        <div className="absolute inset-x-0 bottom-5 mx-auto w-full max-w-[360px] px-5">
          <TabBar
            value={tab}
            onValueChange={(value: string) =>
              setTab(
                DEMOS_TABS.find((t: IDemoTab): boolean => t.value === value)
                  ?.value ?? tab,
              )
            }
            colorScheme={scheme}
            aria-label="Sections"
          >
            {DEMOS_TABS.map(
              ({
                value,
                label,
                icon,
                selectedIcon,
              }: IDemoTab): React.JSX.Element => (
                <TabBar.Item
                  key={value}
                  value={value}
                  label={label}
                  icon={
                    <SfSymbol svg={icon} className={DEMOS_TAB_SIZES[value]} />
                  }
                  selectedIcon={
                    <SfSymbol
                      svg={selectedIcon}
                      className={DEMOS_TAB_SIZES[value]}
                    />
                  }
                />
              ),
            )}
          </TabBar>
        </div>
      </GlassBackdrop>
    </div>
  );
};

const TabBarStage = registerComponent("TabBarStage", TabBarStageBase);

export { TabBarStage };
