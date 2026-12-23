import { Volume, Volume2 } from "lucide-react";
import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { Slider } from "@liquid-glass/react/slider";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SliderStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [volume, setVolume] = useState<number>(0.4);
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <div className="w-full max-w-[380px] px-6">
      <Slider
        aria-label="Volume"
        value={volume}
        onValueChange={setVolume}
        colorScheme={scheme}
        valueText={(v: number): string => `${Math.round(v * 100)} percent`}
        minimumIcon={<Volume className="size-5 opacity-70" />}
        maximumIcon={<Volume2 className="size-5 opacity-70" />}
      />
    </div>
  );
};

const SliderStage = registerComponent("SliderStage", SliderStageBase);

export { SliderStage };
