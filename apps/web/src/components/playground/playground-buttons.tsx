import type { FC } from "react";
import arrowRight from "@/assets/symbols/playground/arrow.right.medium.svg?raw";
import { GlassContainer, GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_BLUE,
  PLAYGROUND_BUTTON_GAP,
} from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundButtonsBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <GlassContainer
      spacing={PLAYGROUND_BUTTON_GAP}
      style={{ gap: PLAYGROUND_BUTTON_GAP }}
      className="flex"
    >
      <GlassView interactive className="flex-1 text-[15px] font-medium">
        <button
          type="button"
          className="flex h-12 w-full touch-none items-center justify-center gap-2 rounded-full whitespace-nowrap"
        >
          Get started
          <SfSymbol svg={arrowRight} className="text-[13px]" />
        </button>
      </GlassView>
      <GlassView
        interactive
        tint={PLAYGROUND_BLUE}
        className="text-[15px] font-medium text-white"
      >
        <button type="button" className="h-12 touch-none rounded-full px-6">
          Publish
        </button>
      </GlassView>
    </GlassContainer>
  );
};

const PlaygroundButtons = registerComponent(
  "PlaygroundButtons",
  PlaygroundButtonsBase,
);

export { PlaygroundButtons };
