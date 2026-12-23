import { useState } from "react";
import type { FC } from "react";
import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_ACTIVE_RADIOS,
  PLAYGROUND_FILL_CLASS,
  PLAYGROUND_RADIOS,
} from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IRadio } from "./interface";
import { toggleRadio } from "./utils/playground.util";

const PlaygroundRadiosBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [active, setActive] = useState<ReadonlySet<string>>(
    PLAYGROUND_ACTIVE_RADIOS,
  );

  return (
    <GlassView className="grid size-[136px] shrink-0 grid-cols-2 place-items-center rounded-[36px] p-2.5">
      {PLAYGROUND_RADIOS.map(
        ({ label, svg, on }: IRadio): React.JSX.Element => {
          const pressed: boolean = active.has(label);
          return (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-pressed={pressed}
              onClick={() => setActive(toggleRadio(active, label))}
              style={pressed ? { backgroundColor: on } : undefined}
              className={cn(
                "grid size-[52px] place-items-center rounded-full transition-[background-color,color,scale] duration-200 active:scale-92",
                pressed
                  ? "text-white"
                  : cn(PLAYGROUND_FILL_CLASS, "text-muted-foreground"),
              )}
            >
              <SfSymbol svg={svg} className="text-[19px]" />
            </button>
          );
        },
      )}
    </GlassView>
  );
};

const PlaygroundRadios = registerComponent(
  "PlaygroundRadios",
  PlaygroundRadiosBase,
);

export { PlaygroundRadios };
