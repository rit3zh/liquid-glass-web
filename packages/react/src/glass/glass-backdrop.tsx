import { useLayoutEffect, useRef } from "react";
import type { FC, RefCallback, RefObject } from "react";
import { useMergedRef } from "../hooks/use-merged-ref";
import { GlassEngine } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import { registerComponent } from "../utils/register-component.util";
import { BackdropContext } from "./context";
import type { IGlassBackdrop } from "./interface";
import "./utils/glass-scheduler.util";

const GlassBackdropBase: FC<IGlassBackdrop> = ({
  source = "dom",
  live = false,
  ref,
  children,
  ...props
}: IGlassBackdrop &
  React.ComponentProps<typeof GlassBackdropBase>): React.ReactNode &
  React.JSX.Element => {
  const backdrop: RefObject<Backdrop | null> = useRef<Backdrop | null>(null);
  const element: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);

  const setRef: RefCallback<HTMLDivElement> = useMergedRef(element, ref);

  useLayoutEffect(() => {
    const engine: GlassEngine | null = GlassEngine.get();
    const root: HTMLDivElement | null = element.current;
    if (!engine || !root) {
      return;
    }
    const created: Backdrop =
      source === "media"
        ? engine.createMediaBackdrop(root, { live })
        : engine.createDomBackdrop(root);
    backdrop.current = created;
    engine.wake();
    return () => {
      backdrop.current = null;
      engine.releaseBackdrop(created);
    };
  }, [source, live]);

  return (
    <BackdropContext value={backdrop}>
      <div ref={setRef} data-glass-backdrop={source} {...props}>
        {children}
      </div>
    </BackdropContext>
  );
};

const GlassBackdrop = registerComponent("GlassBackdrop", GlassBackdropBase);

export { GlassBackdrop };
