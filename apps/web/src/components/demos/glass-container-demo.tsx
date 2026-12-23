import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { GlassContainerStage } from "./glass-container-stage";

const GlassContainerDemoBase = () => {
  return (
    <Demo className="h-[24rem]">
      <GlassContainerStage />
    </Demo>
  );
};

const GlassContainerDemo = registerComponent(
  "GlassContainerDemo",
  GlassContainerDemoBase,
);

export { GlassContainerDemo };
