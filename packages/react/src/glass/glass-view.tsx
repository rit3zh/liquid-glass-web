import { useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { FC, RefCallback, RefObject } from "react";
import { useMergedRef } from "../hooks/use-merged-ref";
import { parseRgba } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { GlassContainerLayer } from "@liquid-glass/core/container";
import type {
  IGlassShapeHandle,
  IGlassShapeOptions,
} from "@liquid-glass/core/container";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { BackdropContext, GlassContainerContext } from "./context";
import type { IGlassView, TGlassViewStyle } from "./interface";

const GlassViewBase: FC<IGlassView> = ({
  variant = "regular",
  interactive = false,
  colorScheme = "auto",
  tint,
  blur,
  refraction,
  className,
  style,
  ref,
  children,
  ...props
}: IGlassView & React.ComponentProps<typeof GlassViewBase>): React.ReactNode &
  React.JSX.Element => {
  const container: GlassContainerLayer | null = useContext(
    GlassContainerContext,
  );
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const [own] = useState<GlassContainerLayer | null>(
    (): GlassContainerLayer | null =>
      container ? null : new GlassContainerLayer(0),
  );
  const layer: GlassContainerLayer | null = container ?? own;
  const element: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const handle: RefObject<IGlassShapeHandle | null> =
    useRef<IGlassShapeHandle | null>(null);

  const options: IGlassShapeOptions = useMemo<IGlassShapeOptions>(
    (): IGlassShapeOptions => ({
      variant,
      interactive,
      colorScheme,
      tint: parseRgba(tint),
      blur,
      refraction,
    }),
    [variant, interactive, colorScheme, tint, blur, refraction],
  );
  const latest: RefObject<IGlassShapeOptions> =
    useRef<IGlassShapeOptions>(options);
  useLayoutEffect(() => {
    latest.current = options;
    handle.current?.update(options);
  }, [options]);

  const setRef: RefCallback<HTMLDivElement> = useMergedRef(element, ref);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = element.current;
    if (!el || !layer) {
      return;
    }
    const added: IGlassShapeHandle = layer.add(el, latest.current);
    handle.current = added;
    return () => {
      added.remove();
      handle.current = null;
    };
  }, [layer]);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = element.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!own || !el || !cv || !backdrop) {
      return;
    }
    return own.mount(el, cv, (): Backdrop | null => backdrop.current);
  }, [own, backdrop]);

  const vars: TGlassViewStyle = {
    "--glass-blur": `${Math.max((blur ?? (variant === "clear" ? 1 : 12)) * 1.5, 2)}px`,
    "--glass-tint": tint
      ? `color-mix(in srgb, ${tint} 55%, transparent)`
      : undefined,
    ...style,
  };

  return (
    <div
      ref={setRef}
      data-glass-view=""
      data-glass-variant={variant}
      className={cn(
        "relative isolate rounded-full",
        interactive && "select-none [&_:is(input,textarea)]:select-text",
        className,
      )}
      style={vars}
      {...props}
    >
      {own ? (
        <canvas
          ref={canvas}
          aria-hidden="true"
          data-glass-canvas=""
          className="pointer-events-none absolute -z-10"
        />
      ) : null}
      {children}
    </div>
  );
};

const GlassView = registerComponent("GlassView", GlassViewBase);

export { GlassView };
