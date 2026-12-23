import { Volume, Volume2 } from "lucide-react";
import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { Slider } from "@liquid-glass/react/slider";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SliderStageBase = () => {
  const [volume, setVolume] = useState(0.4);
  const scheme = useDemoScheme();
  return (
    <div className="w-full max-w-[380px] px-6">
      <Slider
        aria-label="Volume"
        value={volume}
        onValueChange={setVolume}
        colorScheme={scheme}
        valueText={(v) => `${Math.round(v * 100)} percent`}
        minimumIcon={<Volume className="size-5 opacity-70" />}
        maximumIcon={<Volume2 className="size-5 opacity-70" />}
      />
    </div>
  );
};

const SliderStage = registerComponent("SliderStage", SliderStageBase);

export { SliderStage };
