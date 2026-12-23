import { Menu } from "@liquid-glass/react/menu";
import { SfSymbol } from "@/components/ui/sf-symbol";

function rowIcon(svg: string) {
  return (
    <Menu.Item.Icon>
      {({ color }) => (
        <span style={{ color }} className="grid size-6 place-items-center">
          <SfSymbol svg={svg} className="text-[17px]" />
        </span>
      )}
    </Menu.Item.Icon>
  );
}

export { rowIcon };
