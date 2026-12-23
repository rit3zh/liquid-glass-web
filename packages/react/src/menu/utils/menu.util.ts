import type { ReactNode } from "react";
import { GLASS_MENU_ICON_COLORS } from "../../constants/menu.const";
import type { IMenuRowItem, TMenuScheme } from "@liquid-glass/core/menu";
import type { TAnyElement } from "../../utils/interface";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type {
  IMenuContent,
  IMenuItem,
  IMenuItemIcon,
  IMenuText,
  IParsedMenu,
  TMenuAction,
  TMenuEntry,
  TMenuIconColors,
} from "../interface";
import { MenuContent } from "../menu-content";
import { MenuItem } from "../menu-item";
import { MenuItemIcon } from "../menu-item-icon";
import { MenuItemSubtitle } from "../menu-item-subtitle";
import { MenuItemTitle } from "../menu-item-title";
import { MenuLabel } from "../menu-label";
import { MenuSeparator } from "../menu-separator";

function findContent(children: ReactNode): IMenuContent | null {
  for (const element of flattenChildren(children)) {
    const props: IMenuContent | null = propsOf(element, MenuContent);
    if (props) {
      return props;
    }
    const nested: IMenuContent | null = findContent(element.props.children);
    if (nested) {
      return nested;
    }
  }
  return null;
}

function fromEntry(entry: TMenuEntry, index: number): IMenuRowItem {
  if ("separator" in entry) {
    return { id: `separator-${index}`, title: "", separator: true };
  }
  if ("heading" in entry) {
    return { id: `heading-${index}`, title: entry.heading, heading: true };
  }
  const { onSelect: _, ...item }: TMenuAction = entry;
  return item;
}

function fromItem(
  props: IMenuItem,
  index: number,
  scheme: TMenuScheme,
  icons: Array<ReactNode>,
): IMenuRowItem {
  const parts: Array<TAnyElement> = flattenChildren(props.children);
  let title: string = "";
  let subtitle: string | undefined;
  let icon: IMenuItemIcon | undefined;
  for (const part of parts) {
    title = propsOf(part, MenuItemTitle)?.children ?? title;
    subtitle = propsOf(part, MenuItemSubtitle)?.children ?? subtitle;
    icon = propsOf(part, MenuItemIcon) ?? icon;
  }
  const item: IMenuRowItem = { id: props.id ?? `item-${index}`, title };
  if (subtitle !== undefined) {
    item.subtitle = subtitle;
  }
  if (props.checked !== undefined) {
    item.checked = props.checked;
  }
  if (props.destructive) {
    item.destructive = true;
  }
  if (props.disabled) {
    item.disabled = true;
  }
  if (props.keepOpen) {
    item.keepOpen = true;
  }
  if (!icon) {
    return item;
  }
  const { name, path, children }: IMenuItemIcon = icon;
  if (children === undefined || children === null) {
    if (name) {
      item.icon = name;
    }
    if (path) {
      item.iconPath = path;
    }
    return item;
  }
  const colors: TMenuIconColors = GLASS_MENU_ICON_COLORS[scheme];
  const color: string = props.destructive ? colors.destructive : colors.base;
  icons.push(typeof children === "function" ? children({ color }) : children);
  item.iconSlot = icons.length - 1;
  return item;
}

function parseContent(
  content: IMenuContent | null,
  scheme: TMenuScheme,
): IParsedMenu {
  const items: Array<IMenuRowItem> = [];
  const icons: Array<ReactNode> = [];
  const handlers: Record<string, () => void> = {};
  if (!content) {
    return { items, icons, handlers };
  }
  for (const entry of content.items ?? []) {
    items.push(fromEntry(entry, items.length));
    if ("onSelect" in entry && entry.onSelect) {
      handlers[entry.id] = entry.onSelect;
    }
  }
  for (const element of flattenChildren(content.children)) {
    const label: IMenuText | null = propsOf(element, MenuLabel);
    const entry: IMenuItem | null = propsOf(element, MenuItem);
    if (element.type === MenuSeparator) {
      items.push({
        id: `separator-${items.length}`,
        title: "",
        separator: true,
      });
    } else if (label) {
      items.push({
        id: `heading-${items.length}`,
        title: label.children,
        heading: true,
      });
    } else if (entry) {
      const item: IMenuRowItem = fromItem(entry, items.length, scheme, icons);
      items.push(item);
      if (entry.onSelect) {
        handlers[item.id] = entry.onSelect;
      }
    }
  }
  return { items, icons, handlers };
}

export { findContent, parseContent };
