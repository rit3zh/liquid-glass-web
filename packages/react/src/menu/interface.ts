import type { ComponentProps, ReactNode, Ref, RefObject } from "react";
import type {
  IMenuConfig,
  IMenuOrigin,
  IMenuRowItem,
  IMenuSelectEvent,
  IMenuTriggerConfig,
  MenuAnchor,
  TMenuAlignment,
  TMenuColorScheme,
  TMenuIconName,
  TMenuScheme,
} from "@liquid-glass/core/menu";

interface IMenuHandle {
  open: (from?: IMenuOrigin) => void;
  close: () => void;
}

interface IMenu {
  ref?: Ref<IMenuHandle>;
  colorScheme?: TMenuColorScheme;
  onSelect?: (event: IMenuSelectEvent) => void;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

interface IMenuContext {
  handle: IMenuHandle;
  anchor: RefObject<MenuAnchor | null>;
  scheme: TMenuScheme;
  items: Array<IMenuRowItem>;
  icons: Array<ReactNode>;
  content: IMenuContent | null;
  open: boolean;
  select: (event: IMenuSelectEvent) => void;
  openChange: (open: boolean) => void;
}

interface IMenuTrigger extends Omit<ComponentProps<"div">, "ref"> {
  glass?: boolean;
  cornerRadius?: number;
  openOnPress?: boolean;
  config?: IMenuTriggerConfig;
}

type TMenuTriggerButton = Omit<ComponentProps<"button">, "type">;

type TMenuAction = {
  id: string;
  title: string;
  subtitle?: string;
  icon?: TMenuIconName;
  iconPath?: string;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  keepOpen?: boolean;
  onSelect?: () => void;
};

type TMenuEntry = TMenuAction | { separator: true } | { heading: string };

interface IMenuItemIconState {
  color: string;
}

interface IMenuContent {
  items?: Array<TMenuEntry>;
  width?: number;
  alignment?: TMenuAlignment;
  fontFamily?: string;
  config?: IMenuConfig;
  children?: ReactNode;
}

interface IMenuItem {
  id?: string;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  keepOpen?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}

interface IMenuItemIcon {
  name?: TMenuIconName;
  path?: string;
  children?: ReactNode | ((state: IMenuItemIconState) => ReactNode);
}

interface IMenuText {
  children: string;
}

type TMenuCallbacks = Pick<IMenu, "onOpenChange" | "onSelect"> &
  Pick<IParsedMenu, "handlers">;

type TMenuIconColors = Record<"base" | "destructive", string>;

interface IParsedMenu {
  items: Array<IMenuRowItem>;
  icons: Array<ReactNode>;
  handlers: Record<string, () => void>;
}

export {
  type IMenu,
  type IMenuContent,
  type IMenuContext,
  type IMenuHandle,
  type IMenuItem,
  type IMenuItemIcon,
  type IMenuItemIconState,
  type IMenuText,
  type IMenuTrigger,
  type IParsedMenu,
  type TMenuAction,
  type TMenuCallbacks,
  type TMenuEntry,
  type TMenuIconColors,
  type TMenuTriggerButton,
};
