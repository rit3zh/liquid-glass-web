import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import type { FC } from "react";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { Menu } from "@liquid-glass/react/menu";
import { DEMOS_MENU_SORTS } from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TDemoMenuLayout } from "./interface";

const MenuStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [layout, setLayout] = useState<TDemoMenuLayout>("list");
  const [sort, setSort] = useState<string>("Title");
  const scheme: TDemoScheme = useDemoScheme();

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress
        aria-label="View options"
        className="flex h-12 items-center gap-2 px-5 text-[15px] font-semibold"
      >
        {layout === "grid" ? (
          <LayoutGrid className="size-5" />
        ) : (
          <List className="size-5" />
        )}
        {sort}
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item
          id="grid"
          checked={layout === "grid"}
          onSelect={() => setLayout("grid")}
        >
          <Menu.Item.Icon name="grid" />
          <Menu.Item.Title>Grid</Menu.Item.Title>
        </Menu.Item>
        <Menu.Item
          id="list"
          checked={layout === "list"}
          onSelect={() => setLayout("list")}
        >
          <Menu.Item.Icon name="list" />
          <Menu.Item.Title>List</Menu.Item.Title>
        </Menu.Item>
        <Menu.Separator />
        {DEMOS_MENU_SORTS.map((title: string): React.JSX.Element => (
          <Menu.Item
            key={title}
            id={title}
            checked={sort === title}
            onSelect={() => setSort(title)}
          >
            <Menu.Item.Title>{title}</Menu.Item.Title>
          </Menu.Item>
        ))}
      </Menu.Content>
    </Menu>
  );
};

const MenuStage = registerComponent("MenuStage", MenuStageBase);

export { MenuStage };
