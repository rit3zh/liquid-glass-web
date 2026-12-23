import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { Switch } from "@liquid-glass/react/switch";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SwitchStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [first, setFirst] = useState<boolean>(true);
  const [second, setSecond] = useState<boolean>(false);
  const scheme: TDemoScheme = useDemoScheme();
  return (
    <div className="flex items-center gap-8">
      <Switch
        aria-label="First"
        checked={first}
        onCheckedChange={setFirst}
        colorScheme={scheme}
      />
      <Switch
        aria-label="Second"
        checked={second}
        onCheckedChange={setSecond}
        colorScheme={scheme}
      />
    </div>
  );
};

const SwitchStage = registerComponent("SwitchStage", SwitchStageBase);

export { SwitchStage };
