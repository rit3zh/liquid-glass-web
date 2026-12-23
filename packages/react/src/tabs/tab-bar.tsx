import {
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import type {
  FC,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  RefObject,
} from "react";
import { createPortal } from "react-dom";
import { BackdropContext } from "../glass";
import { GLASS_TABS_HEIGHT } from "../constants/tabs.const";
import { TAB_BAR_MARGIN } from "@liquid-glass/core/constants/tab-bar";
import { useSystemDark } from "../hooks/use-system-dark";
import { parseRgba } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { GlassTabBar } from "@liquid-glass/core/tabs";
import type { ITabBarOptions } from "@liquid-glass/core/tabs";
import { cn } from "../utils/cn.util";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import type { ITabBar, ITabBarItem } from "./interface";
import { TabBarItem } from "./tab-bar-item";
import { nextTabIndex, tabsOf } from "./utils/tabs.util";

const TabBarBase: FC<ITabBar> = ({
  value,
  onValueChange,
  colorScheme = "dark",
  accentColor,
  contentColor,
  showLabels = false,
  blur = 25,
  refraction = 1,
  className,
  style,
  children,
  ...props
}: ITabBar & React.ComponentProps<typeof TabBarBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const element: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const slotRoot: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const slots: RefObject<Array<HTMLElement | null>> = useRef<
    Array<HTMLElement | null>
  >([]);
  const tabs: RefObject<Array<HTMLButtonElement | null>> = useRef<
    Array<HTMLButtonElement | null>
  >([]);
  const bar: RefObject<GlassTabBar | null> = useRef<GlassTabBar | null>(null);

  const items: Array<ITabBarItem> = useMemo<Array<ITabBarItem>>(
    (): Array<ITabBarItem> => tabsOf(children),
    [children],
  );
  const selected: number = Math.max(
    items.findIndex((item: ITabBarItem): boolean => item.value === value),
    0,
  );

  const select = useCallback(
    (index: number) => {
      const item: ITabBarItem = items[index];
      if (item && item.value !== value) {
        onValueChange(item.value);
      }
    },
    [items, value, onValueChange],
  );

  const systemIsDark: boolean = useSystemDark();
  const dark: boolean =
    colorScheme === "auto" ? systemIsDark : colorScheme === "dark";
  const accent: string = accentColor ?? (dark ? "#fff" : "#000");
  const content: string =
    contentColor ?? (dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)");

  const options: ITabBarOptions = useMemo<ITabBarOptions>(
    (): ITabBarOptions => ({
      count: items.length,
      selected,
      colorScheme,
      accent: parseRgba(accent),
      content: parseRgba(content),
      blur,
      refraction,
      onSelect: select,
      slot: (index: number, isSelected: boolean): HTMLElement | null =>
        slots.current[index * 2 + (isSelected ? 1 : 0)] ?? null,
    }),
    [
      items.length,
      selected,
      colorScheme,
      accent,
      content,
      blur,
      refraction,
      select,
    ],
  );

  const latest: RefObject<ITabBarOptions> = useRef<ITabBarOptions>(options);
  useLayoutEffect(() => {
    latest.current = options;
    bar.current?.setOptions(options);
  }, [options]);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = element.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!el || !cv) {
      return;
    }
    const created: GlassTabBar = new GlassTabBar(
      el,
      cv,
      (): Backdrop | null => backdrop?.current ?? null,
      latest.current,
    );
    if (!created.attach()) {
      return;
    }
    bar.current = created;
    const root: HTMLDivElement | null = slotRoot.current;
    const observer: MutationObserver = new MutationObserver(() =>
      created.repaint(),
    );
    if (root) {
      observer.observe(root, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      });
    }
    void document.fonts?.ready.then(() => created.repaint());
    return () => {
      observer.disconnect();
      created.destroy();
      bar.current = null;
    };
  }, [backdrop]);

  const labelsKey: string = items
    .map((item: ITabBarItem): string => `${item.value}:${item.label}`)
    .join("|");
  useLayoutEffect(() => {
    bar.current?.repaint();
  }, [labelsKey, showLabels]);

  return (
    <div
      {...props}
      ref={element}
      role="tablist"
      aria-orientation="horizontal"
      data-glass-ignore=""
      data-glass-tabs=""
      className={cn(
        "group/tabs relative isolate flex touch-none items-stretch px-1 select-none",
        className,
      )}
      style={{
        height: GLASS_TABS_HEIGHT,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        const next: number = nextTabIndex(event.key, selected, items.length);
        if (next < 0) {
          return;
        }
        event.preventDefault();
        bar.current?.pulse();
        select(next);
        tabs.current[next]?.focus();
      }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{
          left: -TAB_BAR_MARGIN,
          top: -TAB_BAR_MARGIN,
          width: `calc(100% + ${TAB_BAR_MARGIN * 2}px)`,
          height: `calc(100% + ${TAB_BAR_MARGIN * 2}px)`,
        }}
      />
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-20 rounded-full backdrop-blur-xl group-data-[glass-mode=gl]/tabs:hidden",
          dark ? "bg-neutral-900/80" : "bg-white/80",
        )}
      />
      {items.map((item: ITabBarItem, index: number): React.JSX.Element => {
        const isSelected: boolean = index === selected;
        return (
          <button
            key={item.value}
            ref={(node: HTMLButtonElement | null) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={item.label}
            tabIndex={isSelected ? 0 : -1}
            className={cn(
              "relative flex flex-1 cursor-pointer items-center justify-center rounded-full outline-none",
              "focus-visible:ring-2 focus-visible:ring-white/60",
              "group-data-[glass-mode=gl]/tabs:bg-transparent",
              isSelected && (dark ? "my-1 bg-white/10" : "my-1 bg-black/5"),
            )}
            style={{ color: isSelected ? accent : content }}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              if (e.detail === 0 || !bar.current) {
                bar.current?.pulse();
                select(index);
              }
            }}
          >
            <span className="flex flex-col items-center gap-0.5 group-data-[glass-mode=gl]/tabs:opacity-0">
              {isSelected ? (item.selectedIcon ?? item.icon) : item.icon}
              {showLabels ? (
                <span className="text-[10px] font-medium">{item.label}</span>
              ) : null}
            </span>
          </button>
        );
      })}
      {createPortal(
        <div
          ref={slotRoot}
          aria-hidden="true"
          data-glass-ignore=""
          className="pointer-events-none fixed top-0 left-[-10000px] flex items-start"
        >
          {items.flatMap(
            (item: ITabBarItem, index: number): Array<React.JSX.Element> =>
              [item.icon, item.selectedIcon ?? item.icon].map(
                (icon: ReactNode, state: number): React.JSX.Element => (
                  <div
                    key={`${item.value}-${state}`}
                    ref={(node: HTMLDivElement | null) => {
                      slots.current[index * 2 + state] = node;
                    }}
                    className="inline-flex flex-col items-center gap-0.5"
                    style={{ color: "#fff" }}
                  >
                    {icon}
                    {showLabels ? (
                      <span className="text-[10px] font-medium">
                        {item.label}
                      </span>
                    ) : null}
                  </div>
                ),
              ),
          )}
        </div>,
        document.body,
      )}
    </div>
  );
};

const TabBar = createCompoundComponent("TabBar", TabBarBase, {
  Item: TabBarItem,
});

export { TabBar };
