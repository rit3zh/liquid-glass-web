import { useState } from "react";
import type { FC } from "react";
import minus from "@/assets/symbols/playground/minus.medium.svg?raw";
import plus from "@/assets/symbols/playground/plus.medium.svg?raw";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { GlassView } from "@liquid-glass/react";
import { Switch } from "@liquid-glass/react/switch";
import { NumericText } from "@/components/ui/numeric-text";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { PlaygroundRoundButton } from "./playground-round-button";

const PlaygroundStepperBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [count, setCount] = useState<number>(3);
  const [on, setOn] = useState<boolean>(true);
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <div className="flex items-center justify-between">
      <GlassView className="flex h-12 items-center gap-1 px-2">
        <PlaygroundRoundButton
          label="Decrease"
          svg={minus}
          disabled={count === 0}
          onClick={() => setCount(count - 1)}
        />
        <output className="w-10 text-center text-[19px] font-medium">
          <NumericText value={count} />
        </output>
        <PlaygroundRoundButton
          label="Increase"
          svg={plus}
          disabled={count === 99}
          onClick={() => setCount(count + 1)}
        />
      </GlassView>
      <Switch
        aria-label="Switch"
        checked={on}
        onCheckedChange={setOn}
        colorScheme={scheme}
      />
    </div>
  );
};

const PlaygroundStepper = registerComponent(
  "PlaygroundStepper",
  PlaygroundStepperBase,
);

export { PlaygroundStepper };
