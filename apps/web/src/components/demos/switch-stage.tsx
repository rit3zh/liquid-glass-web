import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { Switch } from "@liquid-glass/react/switch";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SwitchStageBase = () => {
  const [first, setFirst] = useState(true);
  const [second, setSecond] = useState(false);
  const scheme = useDemoScheme();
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
