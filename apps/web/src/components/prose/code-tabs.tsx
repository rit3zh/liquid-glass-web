import { LayoutGroup, motion } from "motion/react";
import { useId, useState } from "react";
import type { FC } from "react";
import { Morph } from "@/components/ui/morph";
import { PROSE_TAB_PILL_TRANSITION } from "@/constants/components/prose.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { CopyButton } from "./copy-button";
import type { ICodeTab, ICodeTabs } from "./interface";

const CodeTabsBase: FC<ICodeTabs> = ({
  tabs,
}: ICodeTabs & React.ComponentProps<typeof CodeTabsBase>): React.ReactNode &
  React.JSX.Element => {
  const groupId: string = useId();
  const [selected, setSelected] = useState<number>(0);
  const tab: ICodeTab = tabs[selected] ?? tabs[0];
  if (!tab) {
    return <></>;
  }

  return (
    <div className="my-5">
      <LayoutGroup id={groupId}>
        <div role="tablist" className="isolate mb-2 flex gap-1 px-1">
          {tabs.map((item: ICodeTab, index: number): React.JSX.Element => {
            const active: boolean = index === selected;
            return (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(index)}
                className={cn(
                  "relative rounded-full px-3 py-1 text-sm transition-colors duration-200",
                  active
                    ? "text-foreground"
                    : "text-faint hover:text-muted-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="tab"
                    transition={PROSE_TAB_PILL_TRANSITION}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-surface"
                  />
                ) : null}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
      <div role="tabpanel" className="doc-code group my-0!">
        <pre>
          <code>
            <Morph>{tab.code}</Morph>
          </code>
        </pre>
        <CopyButton value={tab.code} className="absolute top-2.5 right-2.5" />
      </div>
    </div>
  );
};

const CodeTabs = registerComponent("CodeTabs", CodeTabsBase);

export { CodeTabs };
