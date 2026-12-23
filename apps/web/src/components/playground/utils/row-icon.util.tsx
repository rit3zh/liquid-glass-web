import { Menu } from "@liquid-glass/react/menu";
import type { IMenuItemIconState } from "@liquid-glass/react/menu";
import { SfSymbol } from "@/components/ui/sf-symbol";

function rowIcon(svg: string): React.JSX.Element {
  return (
    <Menu.Item.Icon>
      {({ color }: IMenuItemIconState): React.JSX.Element => (
        <span style={{ color }} className="grid size-6 place-items-center">
          <SfSymbol svg={svg} className="text-[17px]" />
        </span>
      )}
    </Menu.Item.Icon>
  );
}

export { rowIcon };
