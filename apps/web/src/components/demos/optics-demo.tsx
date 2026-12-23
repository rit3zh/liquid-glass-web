import type { FC } from "react";
import { Demo } from "@/components/demo";
import { GlassLens } from "@liquid-glass/react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const OpticsDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo className="h-[18rem]">
      <div className="flex gap-6">
        <GlassLens variant="regular" className="size-28 rounded-full" />
        <GlassLens variant="clear" className="size-28 rounded-full" />
        <GlassLens variant="loupe" className="size-28 rounded-full" />
      </div>
    </Demo>
  );
};

const OpticsDemo = registerComponent("OpticsDemo", OpticsDemoBase);

export { OpticsDemo };
