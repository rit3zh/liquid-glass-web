import type { FC } from "react";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ISfSymbol } from "./interface";

const SfSymbolBase: FC<ISfSymbol> = ({
  svg,
  className,
}: ISfSymbol & React.ComponentProps<typeof SfSymbolBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid place-items-center [&_svg]:overflow-visible",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

const SfSymbol = registerComponent("SfSymbol", SfSymbolBase);

export { SfSymbol };
