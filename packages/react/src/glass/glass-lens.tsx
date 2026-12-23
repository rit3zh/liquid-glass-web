import { isMotionValue } from "motion/react";
import { useContext, useLayoutEffect, useRef } from "react";
import type { FC, RefCallback, RefObject } from "react";
import { useMergedRef } from "../hooks/use-merged-ref";
import { GlassEngine } from "@liquid-glass/core";
import type {
  Backdrop,
  IGlassOptics,
  IGlassViewHandle,
} from "@liquid-glass/core";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { BackdropContext } from "./context";
import type { IGlassLens, TGlassLensStyle } from "./interface";
import { resolveOptics } from "./utils/glass-optics.util";

const GlassLensBase: FC<IGlassLens> = ({
  variant = "regular",
  optics,
  live = false,
  className,
  style,
  ref,
  children,
  ...props
}: IGlassLens & React.ComponentProps<typeof GlassLensBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const element: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const handle: RefObject<IGlassViewHandle | null> =
    useRef<IGlassViewHandle | null>(null);
  const resolved: IGlassOptics = resolveOptics(variant, optics);

  const setRef: RefCallback<HTMLDivElement> = useMergedRef(element, ref);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = element.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    const engine: GlassEngine | null = GlassEngine.get();
    if (!el || !cv) {
      return;
    }
    if (!engine || !backdrop) {
      el.dataset.glassMode = "fallback";
      return;
    }
    const registered: IGlassViewHandle = engine.register({
      element: el,
      canvas: cv,
      backdrop: (): Backdrop | null => backdrop.current,
    });
    handle.current = registered;
    return () => {
      registered.destroy();
      handle.current = null;
    };
  }, [backdrop]);

  useLayoutEffect(() => {
    handle.current?.setOptics(resolved);
    handle.current?.setLive(live);
    if (!optics) {
      return;
    }
    const update = () =>
      handle.current?.setOptics(resolveOptics(variant, optics));
    const values: Array<unknown> = Object.values(optics);
    const stops: Array<VoidFunction> = values.flatMap(
      (value: unknown): Array<VoidFunction> =>
        isMotionValue(value) ? [value.on("change", update)] : [],
    );
    return () => {
      for (const stop of stops) {
        stop();
      }
    };
  });

  const vars: TGlassLensStyle = {
    "--glass-blur": `${Math.max(resolved.blur * 2, 2)}px`,
    ...style,
  };

  return (
    <div
      ref={setRef}
      data-glass-view=""
      data-glass-variant={variant}
      className={cn("relative isolate", className)}
      style={vars}
      {...props}
    >
      <canvas
        ref={canvas}
        data-glass-canvas=""
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
      />
      {children}
    </div>
  );
};

const GlassLens = registerComponent("GlassLens", GlassLensBase);

export { GlassLens };
