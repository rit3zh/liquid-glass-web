import { GlassContainer } from "@liquid-glass/react";
import speakerLow from "@/assets/symbols/playground/speaker.wave.2.fill.svg?raw";
import sun from "@/assets/symbols/playground/sun.max.fill.svg?raw";
import { Calendar } from "@/components/calendar";
import { ControlCenter } from "@/components/control-center";
import { Demo } from "@/components/demo";
import { PLAYGROUND_BLUE } from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { PlaygroundAccordion } from "./playground-accordion";
import { PlaygroundButtons } from "./playground-buttons";
import { PlaygroundColumn } from "./playground-column";
import { PlaygroundLevel } from "./playground-level";
import { PlaygroundPeriod } from "./playground-period";
import { PlaygroundPhoto } from "./playground-photo";
import { PlaygroundSearch } from "./playground-search";
import { PlaygroundStepper } from "./playground-stepper";
import { PlaygroundTabs } from "./playground-tabs";
import { PlaygroundTools } from "./playground-tools";
import { PlaygroundViewMenu } from "./playground-view-menu";
import { PlaygroundVolume } from "./playground-volume";

const PlaygroundBase = () => {
  return (
    <Demo plain className="@container block h-auto">
      <div className="grid grid-cols-[268px] justify-center gap-6 py-8 @min-[600px]:grid-cols-[268px_268px] @min-[840px]:grid-cols-[264px_252px_264px] @min-[840px]:gap-5">
        <PlaygroundColumn>
          <ControlCenter />
          <GlassContainer spacing={0} className="flex justify-center gap-3">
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
          </GlassContainer>
        </PlaygroundColumn>
        <PlaygroundColumn>
          <PlaygroundPhoto />
          <PlaygroundAccordion />
          <PlaygroundButtons />
          <PlaygroundStepper />
          <PlaygroundPeriod />
        </PlaygroundColumn>
        <PlaygroundColumn className="@min-[600px]:col-span-2 @min-[600px]:grid @min-[600px]:grid-cols-subgrid @min-[600px]:items-start @min-[840px]:col-span-1 @min-[840px]:flex @min-[840px]:items-stretch">
          <PlaygroundColumn>
            <PlaygroundTabs />
            <PlaygroundViewMenu />
            <PlaygroundTools />
            <PlaygroundVolume />
            <PlaygroundSearch />
          </PlaygroundColumn>
          <Calendar />
        </PlaygroundColumn>
      </div>
    </Demo>
  );
};

const Playground = registerComponent("Playground", PlaygroundBase);

export { Playground };
