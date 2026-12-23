import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MotionStage } from "./motion-stage";

const MotionDemoBase = () => {
  return (
    <Demo>
      <MotionStage />
    </Demo>
  );
};

const MotionDemo = registerComponent("MotionDemo", MotionDemoBase);

export { MotionDemo };
