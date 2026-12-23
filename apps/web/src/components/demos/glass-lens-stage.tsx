import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import type { TGlassVariant } from "@liquid-glass/core";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { DraggableLens } from "./draggable-lens";
import { asVariant } from "./utils/demos.util";

const GlassLensStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [variant, setVariant] = useState<TGlassVariant>("loupe");
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <>
      <DraggableLens variant={variant} />
      <SegmentedControl
        aria-label="Variant"
        value={variant}
        onValueChange={(v: string) => setVariant(asVariant(v))}
        colorScheme={scheme}
        className="absolute bottom-5 left-1/2 -translate-x-1/2"
      >
        <SegmentedControl.Item value="regular">Regular</SegmentedControl.Item>
        <SegmentedControl.Item value="clear">Clear</SegmentedControl.Item>
        <SegmentedControl.Item value="loupe">Loupe</SegmentedControl.Item>
      </SegmentedControl>
    </>
  );
};

const GlassLensStage = registerComponent("GlassLensStage", GlassLensStageBase);

export { GlassLensStage };
