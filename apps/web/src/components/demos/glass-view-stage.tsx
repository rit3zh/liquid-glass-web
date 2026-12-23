import { Heart, Play } from "lucide-react";
import { useState } from "react";
import type { FC } from "react";
import { GlassView } from "@liquid-glass/react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TDemoMaterial } from "./interface";
import { MaterialPicker } from "./material-picker";

const GlassViewStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [variant, setVariant] = useState<TDemoMaterial>("regular");
  return (
    <>
      <div className="flex -translate-y-5 items-center gap-4">
        <GlassView
          variant={variant}
          interactive
          className="grid size-14 place-items-center"
        >
          <Heart className="size-5" />
        </GlassView>
        <GlassView
          variant={variant}
          interactive
          tint="rgb(10 132 255 / 0.7)"
          className="grid size-14 place-items-center text-white"
        >
          <Play className="size-5" fill="currentColor" />
        </GlassView>
        <GlassView
          variant={variant}
          interactive
          className="flex h-14 items-center px-7 text-[17px] font-semibold"
        >
          Continue
        </GlassView>
      </div>
      <MaterialPicker value={variant} onChange={setVariant} />
    </>
  );
};

const GlassViewStage = registerComponent("GlassViewStage", GlassViewStageBase);

export { GlassViewStage };
