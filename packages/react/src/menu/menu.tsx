import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FC, RefObject } from "react";
import { useSystemDark } from "../hooks/use-system-dark";
import { MenuOverlay } from "@liquid-glass/core/menu";
import type {
  IMenuOrigin,
  IMenuRowItem,
  IMenuSelectEvent,
  MenuAnchor,
  TMenuScheme,
} from "@liquid-glass/core/menu";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import { MenuContext } from "./context";
import { useStable } from "./hooks/use-stable";
import type {
  IMenu,
  IMenuContent,
  IMenuContext,
  IMenuHandle,
  IParsedMenu,
  TMenuCallbacks,
} from "./interface";
import { MenuContent } from "./menu-content";
import { MenuItem } from "./menu-item";
import { MenuLabel } from "./menu-label";
import { MenuSeparator } from "./menu-separator";
import { MenuTrigger } from "./menu-trigger";
import { MenuTriggerButton } from "./menu-trigger-button";
import { findContent, parseContent } from "./utils/menu.util";

const MenuBase: FC<IMenu> = ({
  ref,
  colorScheme = "auto",
  onSelect,
  onOpenChange,
  children,
}: IMenu & React.ComponentProps<typeof MenuBase>): React.ReactNode &
  React.JSX.Element => {
  const dark: boolean = useSystemDark();
  const scheme: TMenuScheme =
    colorScheme === "auto" ? (dark ? "dark" : "light") : colorScheme;
  const anchor: RefObject<MenuAnchor | null> = useRef<MenuAnchor | null>(null);
  const [open, setOpen] = useState<boolean>(false);

  const handle: IMenuHandle = useMemo<IMenuHandle>(
    (): IMenuHandle => ({
      open: (from?: IMenuOrigin) => {
        if (anchor.current) {
          MenuOverlay.get().open(anchor.current, from);
        }
      },
      close: () => {
        if (anchor.current) {
          MenuOverlay.get().close(anchor.current);
        }
      },
    }),
    [],
  );
  useImperativeHandle(ref, (): IMenuHandle => handle, [handle]);

  const content: IMenuContent | null = findContent(children);
  const parsed: IParsedMenu = parseContent(content, scheme);
  const items: Array<IMenuRowItem> = useStable(parsed.items);

  const latest: RefObject<TMenuCallbacks> = useRef<TMenuCallbacks>({
    handlers: parsed.handlers,
    onSelect,
    onOpenChange,
  });
  useLayoutEffect(() => {
    latest.current = { handlers: parsed.handlers, onSelect, onOpenChange };
  });
  const select = useCallback((event: IMenuSelectEvent) => {
    latest.current.handlers[event.id]?.();
    latest.current.onSelect?.(event);
  }, []);
  const openChange = useCallback((next: boolean) => {
    setOpen(next);
    latest.current.onOpenChange?.(next);
  }, []);

  const value: IMenuContext = {
    handle,
    anchor,
    scheme,
    items,
    icons: parsed.icons,
    content,
    open,
    select,
    openChange,
  };
  return <MenuContext value={value}>{children}</MenuContext>;
};

const Menu = createCompoundComponent("Menu", MenuBase, {
  Trigger: MenuTrigger,
  TriggerButton: MenuTriggerButton,
  Content: MenuContent,
  Item: MenuItem,
  Separator: MenuSeparator,
  Label: MenuLabel,
});

export { Menu };
