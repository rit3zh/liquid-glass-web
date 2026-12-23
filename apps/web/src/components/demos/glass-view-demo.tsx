import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { GlassViewStage } from "./glass-view-stage";

const GlassViewDemoBase = () => {
  return (
    <Demo>
      <GlassViewStage />
    </Demo>
  );
};

const GlassViewDemo = registerComponent("GlassViewDemo", GlassViewDemoBase);

export { GlassViewDemo };
