import type { FC } from "react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { PLAYGROUND_FILL_CLASS } from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IRoundButton } from "./interface";

const PlaygroundRoundButtonBase: FC<IRoundButton> = ({
  label,
  svg,
  disabled,
  onClick,
}: IRoundButton &
  React.ComponentProps<typeof PlaygroundRoundButtonBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-full transition-[scale,opacity] active:scale-90 disabled:cursor-default disabled:opacity-35",
        PLAYGROUND_FILL_CLASS,
      )}
    >
      <SfSymbol svg={svg} className="text-[13px]" />
    </button>
  );
};

const PlaygroundRoundButton = registerComponent(
  "PlaygroundRoundButton",
  PlaygroundRoundButtonBase,
);

export { PlaygroundRoundButton };
