import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { Menu } from "@liquid-glass/react/menu";
import { CONTROL_CENTER_RADIUS } from "@/constants/components/control-center.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ControlFace } from "./control-face";
import type { IControlMenu } from "./interface";

const ControlMenuBase = ({ control, choices, on, onToggle }: IControlMenu) => {
  const [chosen, setChosen] = useState(choices[0]);
  const scheme = useDemoScheme();
  const { title, off = "Off" } = control;
  const status = on ? (chosen?.label ?? chosen?.title ?? "On") : off;
  const value = on && chosen ? choices.indexOf(chosen) + 1 : 0;

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress={false}
        cornerRadius={CONTROL_CENTER_RADIUS}
        style={{ borderRadius: CONTROL_CENTER_RADIUS }}
        className="h-[126px]"
      >
        <Menu.TriggerButton
          aria-label={`${title} options, ${status}`}
          className="absolute inset-0 rounded-[inherit]"
        />
        <ControlFace
          control={control}
          on={on}
          status={status}
          value={value}
          onToggle={onToggle}
        />
      </Menu.Trigger>
      <Menu.Content>
        {choices.map((choice) => (
          <Menu.Item
            key={choice.title}
            id={choice.title}
            checked={on && choice.title === chosen?.title}
            onSelect={() => {
              setChosen(choice);
              if (!on) {
                onToggle();
              }
            }}
          >
            <Menu.Item.Title>{choice.title}</Menu.Item.Title>
          </Menu.Item>
        ))}
      </Menu.Content>
    </Menu>
  );
};

const ControlMenu = registerComponent("ControlMenu", ControlMenuBase);

export { ControlMenu };
