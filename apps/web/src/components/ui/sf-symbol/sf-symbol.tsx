import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ISfSymbol } from "./interface";

const SfSymbolBase = ({ svg, className }: ISfSymbol) => {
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
