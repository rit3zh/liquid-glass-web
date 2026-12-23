import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import type { FC } from "react";
import { useDemoStage } from "@/components/demo";
import type { TDemoElementRef } from "@/components/demo/interface";
import {
  GlassContainer,
  GlassView,
  MotionGlassView,
} from "@liquid-glass/react";
import { DEMOS_TOOLBAR_ICONS } from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TDemoMaterial } from "./interface";
import { MaterialPicker } from "./material-picker";

const OverviewStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [variant, setVariant] = useState<TDemoMaterial>("clear");
  const stage: TDemoElementRef | undefined = useDemoStage();

  return (
    <>
      <GlassContainer spacing={24} className="absolute inset-0">
        <div className="absolute top-5 left-5 flex gap-2">
          {DEMOS_TOOLBAR_ICONS.map(
            (Icon: LucideIcon, index: number): React.JSX.Element => (
              <GlassView
                key={index}
                variant={variant}
                interactive
                className="grid size-12 place-items-center"
              >
                <Icon className="size-5" />
              </GlassView>
            ),
          )}
        </div>
        <GlassView
          variant={variant}
          interactive
          className="absolute top-[36%] left-[18%] size-28"
        />
        <MotionGlassView
          variant={variant}
          interactive
          drag
          dragMomentum={false}
          dragConstraints={stage}
          aria-label="Drag me"
          className="absolute top-[42%] left-[52%] h-20 w-36 cursor-grab touch-none active:cursor-grabbing"
        />
      </GlassContainer>
      <MaterialPicker value={variant} onChange={setVariant} />
    </>
  );
};

const OverviewStage = registerComponent("OverviewStage", OverviewStageBase);

export { OverviewStage };
