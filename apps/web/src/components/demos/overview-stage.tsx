import { useState } from "react";
import { useDemoStage } from "@/components/demo";
import {
  GlassContainer,
  GlassView,
  MotionGlassView,
} from "@liquid-glass/react";
import { DEMOS_TOOLBAR_ICONS } from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TDemoMaterial } from "./interface";
import { MaterialPicker } from "./material-picker";

const OverviewStageBase = () => {
  const [variant, setVariant] = useState<TDemoMaterial>("clear");
  const stage = useDemoStage();

  return (
    <>
      <GlassContainer spacing={24} className="absolute inset-0">
        <div className="absolute top-5 left-5 flex gap-2">
          {DEMOS_TOOLBAR_ICONS.map((Icon, index) => (
            <GlassView
              key={index}
              variant={variant}
              interactive
              className="grid size-12 place-items-center"
            >
              <Icon className="size-5" />
            </GlassView>
          ))}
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
