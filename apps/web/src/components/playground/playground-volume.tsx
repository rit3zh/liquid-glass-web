import { useState } from "react";
import type { FC } from "react";
import speaker from "@/assets/symbols/playground/speaker.fill.svg?raw";
import speakerLoud from "@/assets/symbols/playground/speaker.wave.3.fill.svg?raw";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { Slider } from "@liquid-glass/react/slider";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundVolumeBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [volume, setVolume] = useState<number>(0.45);
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <Slider
      aria-label="Volume"
      value={volume}
      onValueChange={setVolume}
      colorScheme={scheme}
      valueText={(v: number): string => `${Math.round(v * 100)} percent`}
      minimumIcon={
        <SfSymbol svg={speaker} className="text-[15px] opacity-60" />
      }
      maximumIcon={
        <SfSymbol svg={speakerLoud} className="text-[15px] opacity-60" />
      }
    />
  );
};

const PlaygroundVolume = registerComponent(
  "PlaygroundVolume",
  PlaygroundVolumeBase,
);

export { PlaygroundVolume };
