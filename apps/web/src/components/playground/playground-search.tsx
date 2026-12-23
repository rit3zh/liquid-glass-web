import type { FC } from "react";
import magnifyingGlass from "@/assets/symbols/playground/magnifyingglass.svg?raw";
import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundSearchBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <GlassView interactive className="group">
      <label className="flex h-12 cursor-text items-center gap-2.5 px-4">
        <SfSymbol
          svg={magnifyingGlass}
          className="text-[16px] text-muted-foreground transition-colors group-focus-within:text-foreground"
        />
        <input
          type="text"
          aria-label="Search"
          placeholder="Search"
          className="min-w-0 flex-1 bg-transparent text-[16px] text-foreground caret-[#0A84FF] outline-none placeholder:text-muted-foreground"
        />
      </label>
    </GlassView>
  );
};

const PlaygroundSearch = registerComponent(
  "PlaygroundSearch",
  PlaygroundSearchBase,
);

export { PlaygroundSearch };
