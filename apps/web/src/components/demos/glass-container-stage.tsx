import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme, useDemoStage } from "@/components/demo";
import type { TDemoElementRef, TDemoScheme } from "@/components/demo/interface";
import {
  GlassContainer,
  GlassView,
  MotionGlassView,
} from "@liquid-glass/react";
import { Slider } from "@liquid-glass/react/slider";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const GlassContainerStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [spacing, setSpacing] = useState<number>(28);
  const stage: TDemoElementRef | undefined = useDemoStage();
  const scheme: TDemoScheme = useDemoScheme();

  return (
    <>
      <GlassContainer spacing={spacing} className="absolute inset-0">
        <GlassView
          variant="clear"
          interactive
          className="absolute top-[22%] left-[18%] size-28"
        />
        <MotionGlassView
          variant="clear"
          interactive
          drag
          dragMomentum={false}
          dragConstraints={stage}
          aria-label="Drag me"
          className="absolute top-[30%] left-[52%] h-20 w-32 cursor-grab touch-none active:cursor-grabbing"
        />
      </GlassContainer>
      <div className="absolute inset-x-8 bottom-5">
        <Slider
          aria-label="Spacing"
          value={spacing}
          onValueChange={setSpacing}
          min={0}
          max={60}
          step={1}
          colorScheme={scheme}
          valueText={(v: number): string => `${Math.round(v)} pixels`}
        />
      </div>
    </>
  );
};

const GlassContainerStage = registerComponent(
  "GlassContainerStage",
  GlassContainerStageBase,
);

export { GlassContainerStage };
