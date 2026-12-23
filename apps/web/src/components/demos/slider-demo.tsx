import type { FC } from "react";
import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SliderStage } from "./slider-stage";

const SliderDemoBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Demo>
      <SliderStage />
    </Demo>
  );
};

const SliderDemo = registerComponent("SliderDemo", SliderDemoBase);

export { SliderDemo };
