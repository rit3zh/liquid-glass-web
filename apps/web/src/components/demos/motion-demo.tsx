import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MotionStage } from "./motion-stage";

const MotionDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo>
      <MotionStage />
    </Demo>
  );
};

const MotionDemo = registerComponent("MotionDemo", MotionDemoBase);

export { MotionDemo };
