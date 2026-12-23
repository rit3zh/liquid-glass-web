import type { FC } from "react";
import {
  ICON_SWAP_CLASS,
  ICON_SWAP_HIDDEN_CLASS,
  ICON_SWAP_SHOWN_CLASS,
} from "@/constants/components/icon-swap.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IIconSwap } from "./interface";

const IconSwapBase: FC<IIconSwap> = ({
  swapped,
  from,
  to,
  turn = false,
}: IIconSwap & React.ComponentProps<typeof IconSwapBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <span aria-hidden="true" className="grid place-items-center">
      <span
        className={cn(
          ICON_SWAP_CLASS,
          swapped ? ICON_SWAP_HIDDEN_CLASS : ICON_SWAP_SHOWN_CLASS,
          swapped && turn && "rotate-60 motion-reduce:rotate-0",
        )}
      >
        {from}
      </span>
      <span
        className={cn(
          ICON_SWAP_CLASS,
          swapped ? ICON_SWAP_SHOWN_CLASS : ICON_SWAP_HIDDEN_CLASS,
          !swapped && turn && "-rotate-60 motion-reduce:rotate-0",
        )}
      >
        {to}
      </span>
    </span>
  );
};

const IconSwap = registerComponent("IconSwap", IconSwapBase);

export { IconSwap };
