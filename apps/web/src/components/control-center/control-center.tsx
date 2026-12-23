import { useState } from "react";
import {
  CONTROL_CENTER_ACTIVE,
  CONTROL_CENTER_CONTROLS,
} from "@/constants/components/control-center.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ControlTile } from "./control-tile";
import { toggleControl } from "./utils/control-center.util";

const ControlCenterBase = () => {
  const [active, setActive] = useState<ReadonlySet<string>>(
    CONTROL_CENTER_ACTIVE,
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      {CONTROL_CENTER_CONTROLS.map((control) => (
        <ControlTile
          key={control.id}
          control={control}
          on={active.has(control.id)}
          onToggle={() => setActive((now) => toggleControl(now, control.id))}
        />
      ))}
    </div>
  );
};

const ControlCenter = registerComponent("ControlCenter", ControlCenterBase);

export { ControlCenter };
