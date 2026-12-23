import type { FC } from "react";
import speakerLow from "@/assets/symbols/playground/speaker.wave.2.fill.svg?raw";
import sun from "@/assets/symbols/playground/sun.max.fill.svg?raw";
import { Calendar } from "@/components/calendar";
import { Demo } from "@/components/demo";
import { PLAYGROUND_BLUE } from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { PlaygroundAccordion } from "./playground-accordion";
import { PlaygroundButtons } from "./playground-buttons";
import { PlaygroundColumn } from "./playground-column";
import { PlaygroundLevel } from "./playground-level";
import { PlaygroundPeriod } from "./playground-period";
import { PlaygroundPhoto } from "./playground-photo";
import { PlaygroundRadios } from "./playground-radios";
import { PlaygroundSearch } from "./playground-search";
import { PlaygroundStepper } from "./playground-stepper";
import { PlaygroundTabs } from "./playground-tabs";
import { PlaygroundTools } from "./playground-tools";
import { PlaygroundViewMenu } from "./playground-view-menu";
import { PlaygroundVolume } from "./playground-volume";

const PlaygroundBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo plain className="@container block h-auto">
      <div className="grid grid-cols-[268px] justify-center gap-6 py-8 @min-[600px]:grid-cols-[268px_268px] @min-[840px]:grid-cols-[264px_252px_264px] @min-[840px]:gap-5">
        <PlaygroundColumn>
          <div className="flex justify-between">
            <PlaygroundRadios />
            <PlaygroundLevel
              label="Brightness"
              svg={sun}
              color="#FF9F0A"
              start={0.55}
            />
            <PlaygroundLevel
              label="Sound"
              svg={speakerLow}
              color={PLAYGROUND_BLUE}
              start={0.7}
            />
          </div>
          <PlaygroundButtons />
          <PlaygroundStepper />
          <PlaygroundPeriod />
          <PlaygroundVolume />
          <PlaygroundSearch />
        </PlaygroundColumn>
        <PlaygroundColumn>
          <PlaygroundPhoto />
          <PlaygroundAccordion />
        </PlaygroundColumn>
        <PlaygroundColumn className="@min-[600px]:col-span-2 @min-[600px]:grid @min-[600px]:grid-cols-subgrid @min-[600px]:items-start @min-[840px]:col-span-1 @min-[840px]:flex @min-[840px]:items-stretch">
          <PlaygroundColumn>
            <PlaygroundTabs />
            <PlaygroundViewMenu />
            <PlaygroundTools />
          </PlaygroundColumn>
          <Calendar />
        </PlaygroundColumn>
      </div>
    </Demo>
  );
};

const Playground = registerComponent("Playground", PlaygroundBase);

export { Playground };
