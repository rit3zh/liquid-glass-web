import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import type { FC, KeyboardEvent, RefObject } from "react";
import { createPortal } from "react-dom";
import { BackdropContext } from "../glass";
import { GLASS_SLIDER_HEIGHT } from "../constants/slider.const";
import {
  SLIDER_MARGIN_X,
  SLIDER_MARGIN_Y,
} from "@liquid-glass/core/constants/slider";
import { parseRgba } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { GlassSlider } from "@liquid-glass/core/slider";
import type { ISliderOptions } from "@liquid-glass/core/slider";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { ISlider } from "./interface";
import { nextSliderValue } from "./utils/slider.util";

const SliderBase: FC<ISlider> = ({
  value,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 1,
  step = 0,
  disabled = false,
  colorScheme = "dark",
  fillColor,
  trackColor,
  thumbColor,
  minimumIcon,
  maximumIcon,
  valueText,
  className,
  style,
  ...props
}: ISlider & React.ComponentProps<typeof SliderBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const track: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const minimum: RefObject<HTMLSpanElement | null> =
    useRef<HTMLSpanElement | null>(null);
  const maximum: RefObject<HTMLSpanElement | null> =
    useRef<HTMLSpanElement | null>(null);
  const minimumSource: RefObject<HTMLSpanElement | null> =
    useRef<HTMLSpanElement | null>(null);
  const maximumSource: RefObject<HTMLSpanElement | null> =
    useRef<HTMLSpanElement | null>(null);
  const sources: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const slider: RefObject<GlassSlider | null> = useRef<GlassSlider | null>(
    null,
  );
  const change: RefObject<(value: number) => void> =
    useRef<(value: number) => void>(onValueChange);
  const commit: RefObject<((value: number) => void) | undefined> = useRef<
    ((value: number) => void) | undefined
  >(onValueCommit);

  const options: ISliderOptions = useMemo<ISliderOptions>(
    (): ISliderOptions => ({
      value,
      min,
      max,
      step,
      disabled,
      colorScheme,
      fill: parseRgba(fillColor),
      track: parseRgba(trackColor),
      thumb: parseRgba(thumbColor),
      onValueChange: (next: number) => change.current(next),
      onValueCommit: (next: number) => commit.current?.(next),
      minimumSymbol: (): HTMLSpanElement | null => minimum.current,
      maximumSymbol: (): HTMLSpanElement | null => maximum.current,
      minimumSource: (): HTMLSpanElement | null => minimumSource.current,
      maximumSource: (): HTMLSpanElement | null => maximumSource.current,
    }),
    [
      value,
      min,
      max,
      step,
      disabled,
      colorScheme,
      fillColor,
      trackColor,
      thumbColor,
    ],
  );

  const latest: RefObject<ISliderOptions> = useRef<ISliderOptions>(options);
  useLayoutEffect(() => {
    change.current = onValueChange;
    commit.current = onValueCommit;
    latest.current = options;
    slider.current?.setOptions(options);
  }, [options, onValueChange, onValueCommit]);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = track.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!el || !cv) {
      return;
    }
    const created: GlassSlider = new GlassSlider(
      el,
      cv,
      (): Backdrop | null => backdrop?.current ?? null,
      latest.current,
    );
    if (!created.attach()) {
      return;
    }
    slider.current = created;
    const observer: MutationObserver = new MutationObserver(() =>
      created.repaint(),
    );
    if (sources.current) {
      observer.observe(sources.current, {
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
      slider.current = null;
    };
  }, [backdrop]);

  const span: number = max - min;
  const dark: boolean = colorScheme !== "light";
  const progress: number =
    span > 0 ? Math.min(Math.max((value - min) / span, 0), 1) : 0;

  return (
    <div
      {...props}
      className={cn("flex items-center gap-[11px] select-none", className)}
      style={{ height: GLASS_SLIDER_HEIGHT, ...style }}
    >
      {minimumIcon ? (
        <span
          ref={minimum}
          aria-hidden="true"
          data-glass-ignore=""
          className="flex shrink-0 items-center"
        >
          {minimumIcon}
        </span>
      ) : null}
      <div
        ref={track}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText?.(value)}
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        data-glass-ignore=""
        data-glass-slider=""
        className={cn(
          "group/slider relative isolate h-full min-w-0 flex-1 touch-pan-y rounded-full outline-none",
          "focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent",
          disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing",
        )}
        style={{ WebkitTapHighlightColor: "transparent" }}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          const next: number | null = disabled
            ? null
            : nextSliderValue({ key: event.key, value, min, max, step });
          if (next === null) {
            return;
          }
          event.preventDefault();
          if (next !== value) {
            slider.current?.pulse();
            onValueChange(next);
            onValueCommit?.(next);
          }
        }}
      >
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute -z-10"
          style={{
            left: -SLIDER_MARGIN_X,
            top: -SLIDER_MARGIN_Y,
            width: `calc(100% + ${SLIDER_MARGIN_X * 2}px)`,
            height: `calc(100% + ${SLIDER_MARGIN_Y * 2}px)`,
          }}
        />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 group-data-[glass-mode=gl]/slider:hidden",
            disabled && "opacity-45",
          )}
        >
          <div
            className={cn(
              "absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full",
              dark ? "bg-[#78788066]" : "bg-[#78787833]",
            )}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${progress * 100}%`,
                background: fillColor ?? "#0A84FF",
              }}
            />
          </div>
          <div
            className="absolute top-1/2 h-6 w-[37px] -translate-y-1/2 rounded-full shadow-[0_1px_6px_rgba(0,0,0,0.25)]"
            style={{
              left: `clamp(0px, calc(100% * ${progress} - 18.5px), calc(100% - 37px))`,
              background: thumbColor ?? "#fff",
            }}
          />
        </div>
      </div>
      {maximumIcon ? (
        <span
          ref={maximum}
          aria-hidden="true"
          data-glass-ignore=""
          className="flex shrink-0 items-center"
        >
          {maximumIcon}
        </span>
      ) : null}
      {minimumIcon || maximumIcon
        ? createPortal(
            <div
              ref={sources}
              aria-hidden="true"
              data-glass-ignore=""
              className="pointer-events-none fixed top-0 left-[-10000px] flex items-start"
            >
              <span ref={minimumSource} className="flex items-center">
                {minimumIcon}
              </span>
              <span ref={maximumSource} className="flex items-center">
                {maximumIcon}
              </span>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
};

const Slider = registerComponent("Slider", SliderBase);

export { Slider };
