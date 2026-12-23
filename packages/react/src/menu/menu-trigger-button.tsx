import { useContext } from "react";
import type { FC, MouseEvent } from "react";
import { registerComponent } from "../utils/register-component.util";
import { TriggerContext } from "./context";
import { useMenu } from "./hooks/use-menu";
import type { IMenuContext, TMenuTriggerButton } from "./interface";

const MenuTriggerButtonBase: FC<TMenuTriggerButton> = ({
  onClick,
  ...props
}: TMenuTriggerButton &
  React.ComponentProps<typeof MenuTriggerButtonBase>): React.ReactNode &
  React.JSX.Element => {
  const menu: IMenuContext = useMenu("Menu.TriggerButton");
  const triggerOpens: boolean = useContext(TriggerContext);
  return (
    <button
      aria-haspopup="menu"
      aria-expanded={menu.open}
      {...props}
      type="button"
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || triggerOpens) {
          return;
        }
        const r: DOMRect = e.currentTarget.getBoundingClientRect();
        menu.handle.open({
          x: r.left,
          y: r.top,
          width: r.width,
          height: r.height,
        });
      }}
    />
  );
};

const MenuTriggerButton = registerComponent(
  "Menu.TriggerButton",
  MenuTriggerButtonBase,
);

export { MenuTriggerButton };
