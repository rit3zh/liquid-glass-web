import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { GlassLensStage } from "./glass-lens-stage";

const GlassLensDemoBase = () => {
  return (
    <Demo>
      <GlassLensStage />
    </Demo>
  );
};

const GlassLensDemo = registerComponent("GlassLensDemo", GlassLensDemoBase);

export { GlassLensDemo };
