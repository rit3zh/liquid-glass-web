import { useLayoutEffect, useRef, useState } from "react";
import type { FC, RefObject } from "react";
import { GlassView, MotionGlassLens } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_LOUPE_INSET,
  PLAYGROUND_LOUPE_SIZE,
  PLAYGROUND_PHOTO_ARROWS,
  PLAYGROUND_PHOTO_VIEWS,
} from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IPhotoArrow, IPhotoReach } from "./interface";
import { turnView } from "./utils/playground.util";

const PlaygroundPhotoBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [view, setView] = useState<number>(0);
  const photo: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );
  const [reach, setReach] = useState<IPhotoReach>({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const element: HTMLDivElement | null = photo.current;
    if (!element) {
      return;
    }
    const observer: ResizeObserver = new ResizeObserver(() => {
      setReach({
        x:
          element.offsetWidth / 2 -
          PLAYGROUND_LOUPE_SIZE / 2 -
          PLAYGROUND_LOUPE_INSET,
        y:
          element.offsetHeight / 2 -
          PLAYGROUND_LOUPE_SIZE / 2 -
          PLAYGROUND_LOUPE_INSET,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={photo} className="relative h-[212px] text-white">
      <div className="absolute inset-0 overflow-hidden rounded-[28px]">
        <img
          src="/media/cat.jpg"
          alt="A ginger cat asleep among daisies"
          draggable={false}
          style={{ translate: PLAYGROUND_PHOTO_VIEWS[view] }}
          className="w-[170%] max-w-none transition-[translate] duration-600 ease-out-quint select-none motion-reduce:transition-none"
        />
      </div>
      {PLAYGROUND_PHOTO_ARROWS.map(
        ({ label, svg, by, side }: IPhotoArrow): React.JSX.Element => (
          <GlassView
            key={label}
            variant="clear"
            interactive
            className={cn("absolute top-[calc(50%-1.25rem)] size-10", side)}
          >
            <button
              type="button"
              aria-label={label}
              onClick={() => setView(turnView(view, by))}
              className="grid size-full place-items-center rounded-full"
            >
              <SfSymbol svg={svg} className="text-[15px]" />
            </button>
          </GlassView>
        ),
      )}
      <MotionGlassLens
        variant="loupe"
        live
        drag
        dragMomentum={false}
        dragConstraints={{
          left: -reach.x,
          right: reach.x,
          top: -reach.y,
          bottom: reach.y,
        }}
        dragElastic={0}
        whileTap={{ scale: 1.06 }}
        aria-label="Loupe"
        className="absolute top-[calc(50%-3rem)] left-[calc(50%-3rem)] z-50 size-24 cursor-grab touch-none rounded-full active:cursor-grabbing"
      />
    </div>
  );
};

const PlaygroundPhoto = registerComponent(
  "PlaygroundPhoto",
  PlaygroundPhotoBase,
);

export { PlaygroundPhoto };
