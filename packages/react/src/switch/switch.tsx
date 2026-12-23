import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import type { FC, MouseEvent, RefObject } from "react";
import { BackdropContext } from "../glass";
import {
  SWITCH_HEIGHT,
  SWITCH_MARGIN,
  SWITCH_WIDTH,
} from "@liquid-glass/core/constants/switch";
import { parseRgba } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { GlassSwitch } from "@liquid-glass/core/switch";
import type { ISwitchOptions } from "@liquid-glass/core/switch";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { ISwitch } from "./interface";

const SwitchBase: FC<ISwitch> = ({
  checked,
  onCheckedChange,
  disabled = false,
  colorScheme = "dark",
  onColor,
  offColor,
  thumbColor,
  className,
  style,
  onClick,
  ...props
}: ISwitch & React.ComponentProps<typeof SwitchBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const button: RefObject<HTMLButtonElement | null> =
    useRef<HTMLButtonElement | null>(null);
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const glass: RefObject<GlassSwitch | null> = useRef<GlassSwitch | null>(null);
  const change: RefObject<(checked: boolean) => void> =
    useRef<(checked: boolean) => void>(onCheckedChange);

  const options: ISwitchOptions = useMemo<ISwitchOptions>(
    (): ISwitchOptions => ({
      checked,
      disabled,
      colorScheme,
      on: parseRgba(onColor),
      off: parseRgba(offColor),
      thumb: parseRgba(thumbColor),
      onCheckedChange: (next: boolean) => change.current(next),
    }),
    [checked, disabled, colorScheme, onColor, offColor, thumbColor],
  );

  const latest: RefObject<ISwitchOptions> = useRef<ISwitchOptions>(options);
  useLayoutEffect(() => {
    change.current = onCheckedChange;
    latest.current = options;
    glass.current?.setOptions(options);
  }, [options, onCheckedChange]);

  useLayoutEffect(() => {
    const el: HTMLButtonElement | null = button.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!el || !cv) {
      return;
    }
    const created: GlassSwitch = new GlassSwitch(
      el,
      cv,
      (): Backdrop | null => backdrop?.current ?? null,
      latest.current,
    );
    if (!created.attach()) {
      return;
    }
    glass.current = created;
    return () => {
      created.destroy();
      glass.current = null;
    };
  }, [backdrop]);

  const dark: boolean = colorScheme !== "light";

  return (
    <button
      {...props}
      ref={button}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      data-glass-ignore=""
      data-glass-switch=""
      className={cn(
        "group/switch relative isolate inline-block shrink-0 touch-pan-y rounded-full outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent",
        disabled ? "cursor-default" : "cursor-pointer",
        className,
      )}
      style={{
        width: SWITCH_WIDTH,
        height: SWITCH_HEIGHT,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (disabled || event.defaultPrevented) {
          return;
        }
        if (!glass.current) {
          onCheckedChange(!checked);
        } else if (event.detail === 0) {
          glass.current.toggle();
        }
      }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{
          left: -SWITCH_MARGIN,
          top: -SWITCH_MARGIN,
          width: `calc(100% + ${SWITCH_MARGIN * 2}px)`,
          height: `calc(100% + ${SWITCH_MARGIN * 2}px)`,
        }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-full transition-colors duration-200 group-data-[glass-mode=gl]/switch:hidden",
          disabled && "opacity-50",
        )}
        style={{
          background: checked
            ? (onColor ?? (dark ? "#30D158" : "#34C759"))
            : (offColor ?? (dark ? "#59595E" : "#C5C5C7")),
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 h-6 w-[37px] rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-transform duration-200"
          style={{
            background: thumbColor ?? "#fff",
            transform: `translateX(${checked ? 22 : 0}px)`,
          }}
        />
      </span>
    </button>
  );
};

const Switch = registerComponent("Switch", SwitchBase);

export { Switch };
