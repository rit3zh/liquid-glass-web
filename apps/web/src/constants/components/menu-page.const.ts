import type { ReactNode } from "react";
import type { IPropDefinition } from "@/components/prose/interface";

const MENU_PAGE_CODE = `import { Menu } from '@liquid-glass/react/menu';

<Menu>
  <Menu.Trigger aria-label="View options" className="flex h-11 items-center px-4">
    Sort
  </Menu.Trigger>
  <Menu.Content>
    <Menu.Item id="grid" checked={layout === 'grid'} onSelect={() => setLayout('grid')}>
      <Menu.Item.Icon name="grid" />
      <Menu.Item.Title>Grid</Menu.Item.Title>
    </Menu.Item>
    <Menu.Separator />
    <Menu.Label>Danger zone</Menu.Label>
    <Menu.Item id="delete" destructive onSelect={remove}>
      <Menu.Item.Icon name="trash" />
      <Menu.Item.Title>Delete</Menu.Item.Title>
      <Menu.Item.Subtitle>Can't be undone</Menu.Item.Subtitle>
    </Menu.Item>
  </Menu.Content>
</Menu>`;

const MENU_PAGE_PARTS_COLUMNS: Array<string> = ["Part", "What it is"];

const MENU_PAGE_PARTS_ROWS: Array<Array<ReactNode>> = [
  [
    "Menu",
    "Holds the state. Takes colorScheme, onSelect, onOpenChange and a ref",
  ],
  ["Menu.Trigger", "The glass the menu grows out of"],
  [
    "Menu.TriggerButton",
    "A button inside the trigger that opens the menu from itself",
  ],
  ["Menu.Content", "The rows, as children or as an items array"],
  ["Menu.Item", "A row. Holds Icon, Title and Subtitle"],
  ["Menu.Separator", "A line between groups"],
  ["Menu.Label", "A heading over a group"],
];

const MENU_PAGE_ICONS_CODE = `<Menu.Item.Icon>
  {({ color }) => <Folder size={20} color={color} strokeWidth={1.75} />}
</Menu.Item.Icon>`;

const MENU_PAGE_ITEMS_ARRAY_CODE = `<Menu.Content
  items={[
    { id: 'copy', title: 'Copy', icon: 'copy' },
    { id: 'share', title: 'Share', icon: 'share' },
    { separator: true },
    { id: 'delete', title: 'Delete', icon: 'trash', destructive: true },
  ]}
/>`;

const MENU_PAGE_OPEN_FROM_CODE = `const menu = useRef<IMenuHandle>(null);

<div onContextMenu={(e) => {
  e.preventDefault();
  menu.current?.open({ x: e.clientX, y: e.clientY, width: 0, height: 0 });
}} />`;

const MENU_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "colorScheme",
    type: '"light" | "dark" | "auto"',
    default: '"auto"',
    description: "Which appearance to draw. auto follows the system.",
  },
  {
    name: "onSelect",
    type: "(event: IMenuSelectEvent) => void",
    description: "Called with the id, index and title of the row chosen.",
  },
  {
    name: "onOpenChange",
    type: "(open: boolean) => void",
    description: "Called as it opens and closes.",
  },
  {
    name: "ref",
    type: "Ref<IMenuHandle>",
    description: "open(from?) and close().",
  },
];

const MENU_PAGE_TRIGGER_PROPS: Array<IPropDefinition> = [
  {
    name: "glass",
    type: "boolean",
    default: "true",
    description: "Draw the trigger as glass.",
  },
  {
    name: "cornerRadius",
    type: "number",
    description: "Corner radius of the glass, px. A capsule when left out.",
  },
  {
    name: "openOnPress",
    type: "boolean",
    default: "true",
    description: "Open when any part of the trigger is pressed.",
  },
  {
    name: "config",
    type: "IMenuTriggerConfig",
    description:
      "The trigger's glass and the morph: morphOrigin, shrink, absorb, blur, tint, refraction, jelly.",
  },
];

const MENU_PAGE_CONTENT_PROPS: Array<IPropDefinition> = [
  {
    name: "items",
    type: "Array<TMenuEntry>",
    description: "Rows as data, instead of children.",
  },
  {
    name: "width",
    type: "number",
    description: "Width of the menu, px. Fits the rows when left out.",
  },
  {
    name: "alignment",
    type: '"auto" | "start" | "center" | "end"',
    default: '"auto"',
    description:
      "Where the menu lines up with its trigger. auto follows the nearer side of the window, and centres in the middle.",
  },
  { name: "fontFamily", type: "string", description: "The rows' font." },
  {
    name: "config",
    type: "IMenuConfig",
    description:
      "The open menu's glass: blur, tint, saturation, refraction, rim, shine, jelly, speed.",
  },
];

const MENU_PAGE_ITEM_PROPS: Array<IPropDefinition> = [
  {
    name: "id",
    type: "string",
    description: "Identifies the row in onSelect.",
  },
  { name: "checked", type: "boolean", description: "Shows a check mark." },
  {
    name: "destructive",
    type: "boolean",
    description: "Draws the row in red.",
  },
  { name: "disabled", type: "boolean", description: "Can't be chosen." },
  {
    name: "keepOpen",
    type: "boolean",
    description: "Choosing it leaves the menu open.",
  },
  {
    name: "onSelect",
    type: "() => void",
    description: "Called when it is chosen.",
  },
];

export {
  MENU_PAGE_CODE,
  MENU_PAGE_CONTENT_PROPS,
  MENU_PAGE_ICONS_CODE,
  MENU_PAGE_ITEM_PROPS,
  MENU_PAGE_ITEMS_ARRAY_CODE,
  MENU_PAGE_OPEN_FROM_CODE,
  MENU_PAGE_PARTS_COLUMNS,
  MENU_PAGE_PARTS_ROWS,
  MENU_PAGE_PROPS,
  MENU_PAGE_TRIGGER_PROPS,
};
