import {
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import type { FC, KeyboardEvent, MouseEvent, RefObject } from "react";
import { createPortal } from "react-dom";
import { BackdropContext } from "../glass";
import { TAB_BAR_MARGIN } from "@liquid-glass/core/constants/tab-bar";
import { useSystemDark } from "../hooks/use-system-dark";
import { parseRgba } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { GlassTabBar } from "@liquid-glass/core/tabs";
import type { ITabBarGeometry, ITabBarOptions } from "@liquid-glass/core/tabs";
import { cn } from "../utils/cn.util";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import type { ISegmentedControl, ISegmentedControlItem } from "./interface";
import { SegmentedControlItem } from "./segmented-control-item";
import {
  nextSegmentIndex,
  segmentedGeometry,
  segmentsOf,
} from "./utils/segmented.util";

const SegmentedControlBase: FC<ISegmentedControl> = ({
  value,
  onValueChange,
  colorScheme = "dark",
  contentColor,
  accentColor,
  height = 28,
  blur = 25,
  refraction = 1,
  disabled = false,
  className,
  style,
  children,
  ...props
}: ISegmentedControl &
  React.ComponentProps<typeof SegmentedControlBase>): React.ReactNode &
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
  const segments: RefObject<Array<HTMLButtonElement | null>> = useRef<
    Array<HTMLButtonElement | null>
  >([]);
  const bar: RefObject<GlassTabBar | null> = useRef<GlassTabBar | null>(null);

  const items: Array<ISegmentedControlItem> = useMemo<
    Array<ISegmentedControlItem>
  >((): Array<ISegmentedControlItem> => segmentsOf(children), [children]);
  const selected: number = Math.max(
    items.findIndex(
      (item: ISegmentedControlItem): boolean => item.value === value,
    ),
    0,
  );

  const select = useCallback(
    (index: number) => {
      const item: ISegmentedControlItem = items[index];
      if (item && item.value !== value && !disabled) {
        onValueChange(item.value);
      }
    },
    [items, value, onValueChange, disabled],
  );

  const systemIsDark: boolean = useSystemDark();
  const dark: boolean =
    colorScheme === "auto" ? systemIsDark : colorScheme === "dark";
  const content: string = contentColor ?? (dark ? "#fff" : "#111113");
  const accent: string = accentColor ?? content;
  const geometry: ITabBarGeometry = useMemo<ITabBarGeometry>(
    (): ITabBarGeometry => segmentedGeometry(height),
    [height],
  );

  const options: ITabBarOptions = useMemo<ITabBarOptions>(
    (): ITabBarOptions => ({
      count: items.length,
      selected,
      colorScheme,
      accent: parseRgba(accent),
      content: parseRgba(content),
      blur,
      refraction,
      geometry,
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
      geometry,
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

  return (
    <div
      {...props}
      ref={element}
      role="radiogroup"
      aria-disabled={disabled || undefined}
      data-glass-ignore=""
      data-glass-segmented=""
      className={cn(
        "group/segmented relative isolate inline-grid touch-none auto-cols-fr grid-flow-col select-none",
        disabled && "pointer-events-none opacity-45",
        className,
      )}
      style={{ height, WebkitTapHighlightColor: "transparent", ...style }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        const next: number = nextSegmentIndex(
          event.key,
          selected,
          items.length,
        );
        if (next < 0 || disabled) {
          return;
        }
        event.preventDefault();
        if (next !== selected) {
          bar.current?.pulse();
          select(next);
        }
        segments.current[next]?.focus();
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
          "absolute inset-0 -z-20 rounded-full backdrop-blur-xl group-data-[glass-mode=gl]/segmented:hidden",
          dark ? "bg-neutral-800/70" : "bg-white/70",
        )}
      />
      {items.map((item: ISegmentedControlItem, index: number) => {
        const isSelected: boolean = index === selected;
        return (
          <button
            key={item.value}
            ref={(node: HTMLButtonElement | null) => {
              segments.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={item.label}
            tabIndex={isSelected ? 0 : -1}
            disabled={disabled}
            className={cn(
              "relative flex cursor-pointer items-center justify-center rounded-full px-[9px] text-[13px] whitespace-nowrap outline-none",
              "focus-visible:ring-2 focus-visible:ring-current/50",
              isSelected &&
                "m-0.5 group-data-[glass-mode=gl]/segmented:m-0 group-data-[glass-mode=gl]/segmented:bg-transparent",
              isSelected && (dark ? "bg-white/20" : "bg-black/10"),
            )}
            style={{ color: isSelected ? accent : content }}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              if (e.detail === 0 || !bar.current) {
                bar.current?.pulse();
                select(index);
              }
            }}
          >
            <span
              className={cn(
                "flex items-center gap-1.5 group-data-[glass-mode=gl]/segmented:opacity-0",
                isSelected && "font-medium",
              )}
            >
              {item.children}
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
            (
              item: ISegmentedControlItem,
              index: number,
            ): Array<React.JSX.Element> =>
              [false, true].map((isSelected: boolean): React.JSX.Element => (
                <div
                  key={`${item.value}-${isSelected ? 1 : 0}`}
                  ref={(node: HTMLDivElement | null) => {
                    slots.current[index * 2 + (isSelected ? 1 : 0)] = node;
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[13px] leading-[19.5px] whitespace-nowrap",
                    isSelected && "font-medium",
                  )}
                  style={{ color: "#fff" }}
                >
                  {item.children}
                </div>
              )),
          )}
        </div>,
        document.body,
      )}
    </div>
  );
};

const SegmentedControl = createCompoundComponent(
  "SegmentedControl",
  SegmentedControlBase,
  {
    Item: SegmentedControlItem,
  },
);

export { SegmentedControl };
