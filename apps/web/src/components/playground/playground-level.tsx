import type { FC } from "react";
import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useLevel } from "./hooks/use-level";
import type { ILevel, ILevelControl } from "./interface";

const PlaygroundLevelBase: FC<ILevel> = ({
  label,
  svg,
  color,
  start,
}: ILevel & React.ComponentProps<typeof PlaygroundLevelBase>): React.ReactNode &
  React.JSX.Element => {
  const {
    value,
    onPointerDown,
    onPointerMove,
    onRelease,
    onKeyDown,
  }: ILevelControl = useLevel(start);

  return (
    <GlassView interactive className="h-[136px] w-14 shrink-0 rounded-[28px]">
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
        className="absolute inset-0 cursor-grab touch-none overflow-hidden rounded-[inherit] bg-black/8 active:cursor-grabbing dark:bg-white/8"
      >
        <div
          className="absolute inset-0 origin-bottom bg-white dark:bg-white/90"
          style={{ transform: `scaleY(${value})` }}
        />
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
