import { useContext, useLayoutEffect, useRef, useState } from "react";
import type { FC, RefCallback, RefObject } from "react";
import { useMergedRef } from "../hooks/use-merged-ref";
import type { Backdrop } from "@liquid-glass/core";
import { GlassContainerLayer } from "@liquid-glass/core/container";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { BackdropContext, GlassContainerContext } from "./context";
import type { IGlassContainer } from "./interface";

const GlassContainerBase: FC<IGlassContainer> = ({
  spacing = 20,
  className,
  ref,
  children,
  ...props
}: IGlassContainer &
  React.ComponentProps<typeof GlassContainerBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const [layer] = useState<GlassContainerLayer>(
    (): GlassContainerLayer => new GlassContainerLayer(spacing),
  );
  const host: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);

  const setRef: RefCallback<HTMLDivElement> = useMergedRef(host, ref);

  useLayoutEffect(() => {
    layer.setSpacing(spacing);
  }, [layer, spacing]);

  useLayoutEffect(() => {
    const el: HTMLDivElement | null = host.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!el || !cv || !backdrop) {
      return;
    }
    return layer.mount(el, cv, (): Backdrop | null => backdrop.current);
  }, [layer, backdrop]);

  return (
    <GlassContainerContext value={layer}>
      <div
        ref={setRef}
        data-glass-container=""
        className={cn("relative isolate", className)}
        {...props}
      >
        <canvas
          ref={canvas}
          aria-hidden="true"
          data-glass-canvas=""
          data-glass-ignore=""
          className="pointer-events-none absolute -z-10"
        />
        {children}
      </div>
    </GlassContainerContext>
  );
};

const GlassContainer = registerComponent("GlassContainer", GlassContainerBase);

export { GlassContainer };
