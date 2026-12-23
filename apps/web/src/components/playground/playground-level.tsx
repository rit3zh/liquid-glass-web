import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_LEVEL_CLIP,
  PLAYGROUND_LEVEL_TINT,
} from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useLevel } from "./hooks/use-level";
import type { ILevel } from "./interface";

const PlaygroundLevelBase = ({ label, svg, color, start }: ILevel) => {
  const { value, onPointerDown, onPointerMove, onRelease, onKeyDown } =
    useLevel(start);

  return (
    <GlassView
      interactive
      variant="clear"
      tint={PLAYGROUND_LEVEL_TINT}
      className="h-[126px] w-[57px]"
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        onKeyDown={onKeyDown}
        className="absolute inset-0 cursor-grab touch-none rounded-[inherit] active:cursor-grabbing"
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-[inherit]"
          style={{ clipPath: PLAYGROUND_LEVEL_CLIP }}
        >
          <div
            className="absolute inset-0 origin-bottom bg-white/92 dark:bg-white/88"
            style={{ transform: `scaleY(${value})` }}
          />
        </div>
        <span
          className="absolute inset-x-0 bottom-4 grid place-items-center"
          style={{ color }}
        >
          <SfSymbol svg={svg} className="h-5 text-[19px]" />
        </span>
      </div>
    </GlassView>
  );
};

const PlaygroundLevel = registerComponent(
  "PlaygroundLevel",
  PlaygroundLevelBase,
);

export { PlaygroundLevel };
