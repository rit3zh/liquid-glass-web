import { useLayoutEffect, useRef, useState } from "react";
import type { FC, RefObject, UIEvent } from "react";
import {
  APP_LIST_LEAD_ROWS,
  APP_LIST_RISE_CLASS,
  APP_LIST_TABS,
  APP_LIST_TITLE_HEIGHT,
} from "@/constants/components/app-list.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { AppRows } from "./app-rows";
import type { IAppList, TApp, TAppTab } from "./interface";
import { riseStyle } from "./utils/app-list.util";

const AppListBase: FC<IAppList> = ({
  tab,
  label,
}: IAppList & React.ComponentProps<typeof AppListBase>): React.ReactNode &
  React.JSX.Element => {
  const scroller: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const offsets: RefObject<Map<TAppTab, number>> = useRef<Map<TAppTab, number>>(
    new Map<TAppTab, number>(),
  );
  const [collapsed, setCollapsed] = useState<boolean>(false);

  useLayoutEffect(() => {
    scroller.current?.scrollTo(0, offsets.current.get(tab) ?? 0);
  }, [tab]);

  const names: Array<TApp> = APP_LIST_TABS[tab];
  return (
    <>
      <div
        ref={scroller}
        role="tabpanel"
        aria-label={label}
        tabIndex={0}
        className="no-scrollbar absolute inset-0 overflow-y-auto outline-none"
        onScroll={(e: UIEvent<HTMLDivElement>) => {
          const top: number = e.currentTarget.scrollTop;
          offsets.current.set(tab, top);
          setCollapsed(top > APP_LIST_TITLE_HEIGHT);
        }}
      >
        <div key={tab} className="pb-24">
          <div
            aria-hidden="true"
            className={cn(
              "px-6 pt-6 pb-2 text-[28px] leading-9 font-semibold tracking-[-0.02em] text-foreground",
              APP_LIST_RISE_CLASS,
            )}
          >
            {label}
          </div>
          <AppRows names={names.slice(0, APP_LIST_LEAD_ROWS)} from={1} />
          {tab === "home" ? (
            <div
              className={cn("px-6 py-3", APP_LIST_RISE_CLASS)}
              style={riseStyle(APP_LIST_LEAD_ROWS + 1)}
            >
              <img
                src="/media/cat.jpg"
                alt=""
                draggable={false}
                className="h-52 w-full rounded-[18px] object-cover object-[50%_46%] select-none sm:h-64"
              />
            </div>
          ) : null}
          <AppRows
            names={names.slice(APP_LIST_LEAD_ROWS)}
            from={APP_LIST_LEAD_ROWS + 2}
          />
        </div>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-surface from-45% to-transparent pt-3.5 text-center text-[15px] leading-5 font-semibold text-foreground transition-opacity duration-200",
          collapsed ? "opacity-100" : "opacity-0",
        )}
      >
        {label}
      </div>
    </>
  );
};

const AppList = registerComponent("AppList", AppListBase);

export { AppList };
