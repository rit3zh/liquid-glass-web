import { useState } from "react";
import type { FC } from "react";
import reset from "@/assets/symbols/playground/arrow.counterclockwise.svg?raw";
import chevronDown from "@/assets/symbols/playground/chevron.down.medium.svg?raw";
import heart from "@/assets/symbols/playground/heart.svg?raw";
import grid from "@/assets/symbols/square.grid.2x2.svg?raw";
import { useDemoScheme } from "@/components/demo";
import type { TDemoScheme } from "@/components/demo/interface";
import { Menu } from "@liquid-glass/react/menu";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_VIEW_DEFAULT,
  PLAYGROUND_VIEW_LAYOUTS,
  PLAYGROUND_VIEW_SORTS,
} from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IViewLayout, IViewOptions, IViewSort } from "./interface";
import { rowIcon } from "./utils/row-icon.util";

const PlaygroundViewMenuBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [view, setView] = useState<IViewOptions>(PLAYGROUND_VIEW_DEFAULT);
  const scheme: TDemoScheme = useDemoScheme();
  const layout: IViewLayout | undefined = PLAYGROUND_VIEW_LAYOUTS.find(
    ({ id }: IViewLayout): boolean => id === view.layout,
  );
  const sort: IViewSort | undefined = PLAYGROUND_VIEW_SORTS.find(
    ({ id }: IViewSort): boolean => id === view.sort,
  );

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress
        aria-label={`View options, sorted by ${sort?.title ?? ""}`}
        className="flex h-12 items-center gap-2.5 px-5 text-[15px] font-medium"
      >
        <SfSymbol svg={layout?.svg ?? grid} className="w-5 text-[16px]" />
        {sort?.title}
        <SfSymbol
          svg={chevronDown}
          className="ml-auto text-[11px] opacity-60"
        />
      </Menu.Trigger>
      <Menu.Content>
        {PLAYGROUND_VIEW_LAYOUTS.map(
          ({ id, title, svg }: IViewLayout): React.JSX.Element => (
            <Menu.Item
              key={id}
              id={id}
              checked={view.layout === id}
              onSelect={() => setView({ ...view, layout: id })}
            >
              {rowIcon(svg)}
              <Menu.Item.Title>{title}</Menu.Item.Title>
            </Menu.Item>
          ),
        )}
        <Menu.Separator />
        <Menu.Label>Sort By</Menu.Label>
        {PLAYGROUND_VIEW_SORTS.map(
          ({ id, title, svg, orders }: IViewSort): React.JSX.Element => {
            const chosen: boolean = view.sort === id;
            return (
              <Menu.Item
                key={id}
                id={id}
                checked={chosen}
                onSelect={() =>
                  setView({
                    ...view,
                    sort: id,
                    reversed: chosen ? !view.reversed : false,
                  })
                }
              >
                {rowIcon(svg)}
                <Menu.Item.Title>{title}</Menu.Item.Title>
                {chosen ? (
                  <Menu.Item.Subtitle>
                    {orders[view.reversed ? 1 : 0]}
                  </Menu.Item.Subtitle>
                ) : null}
              </Menu.Item>
            );
          },
        )}
        <Menu.Separator />
        <Menu.Item
          id="favorites"
          keepOpen
          checked={view.favorites}
          onSelect={() => setView({ ...view, favorites: !view.favorites })}
        >
          {rowIcon(heart)}
          <Menu.Item.Title>Favorites Only</Menu.Item.Title>
        </Menu.Item>
        <Menu.Item
          id="reset"
          destructive
          onSelect={() => setView(PLAYGROUND_VIEW_DEFAULT)}
        >
          {rowIcon(reset)}
          <Menu.Item.Title>Reset View</Menu.Item.Title>
        </Menu.Item>
      </Menu.Content>
    </Menu>
  );
};

const PlaygroundViewMenu = registerComponent(
  "PlaygroundViewMenu",
  PlaygroundViewMenuBase,
);

export { PlaygroundViewMenu };
