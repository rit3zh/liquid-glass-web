import { GlassView } from "@liquid-glass/react";
import { CONTROL_CENTER_RADIUS } from "@/constants/components/control-center.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ControlFace } from "./control-face";
import { ControlMenu } from "./control-menu";
import type { IControlTile } from "./interface";

const ControlTileBase = ({ control, on, onToggle }: IControlTile) => {
  const { title, wide, choices } = control;
  if (choices) {
    return (
      <ControlMenu
        control={control}
        choices={choices}
        on={on}
        onToggle={onToggle}
      />
    );
  }

  return (
    <GlassView
      interactive
      style={{ borderRadius: wide ? undefined : CONTROL_CENTER_RADIUS }}
      className={wide ? "col-span-2 h-[58px]" : "h-[126px]"}
    >
      <button
        type="button"
        aria-label={title}
        aria-pressed={on}
        onClick={onToggle}
        className="absolute inset-0 rounded-[inherit]"
      />
      <ControlFace
        control={control}
        on={on}
        status={on ? "On" : "Off"}
        value={on ? 1 : 0}
      />
    </GlassView>
  );
};

const ControlTile = registerComponent("ControlTile", ControlTileBase);

export { ControlTile };
