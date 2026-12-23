import type { FC } from "react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  APP_LIST_APPS,
  APP_LIST_RISE_CLASS,
} from "@/constants/components/app-list.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IAppRows, TApp } from "./interface";
import { appGlyph, riseStyle } from "./utils/app-list.util";

const AppRowsBase: FC<IAppRows> = ({
  names,
  from,
}: IAppRows & React.ComponentProps<typeof AppRowsBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <ul className="m-0 list-none px-6">
      {names.map((name: TApp, index: number): React.JSX.Element => (
        <li
          key={name}
          className={cn(
            "group m-0 flex h-14 items-center text-[15px] sm:h-11",
            APP_LIST_RISE_CLASS,
          )}
          style={riseStyle(from + index)}
        >
          <SfSymbol
            svg={appGlyph(name)}
            className="mr-4 w-6 shrink-0 text-[20px] text-foreground sm:mr-3.5 sm:text-[17px]"
          />
          <div className="flex min-w-0 flex-1 flex-col leading-5 sm:flex-row">
            <span className="shrink-0 tracking-[-0.01em] text-foreground sm:w-28">
              {name}
            </span>
            <span className="truncate text-[13px] text-muted-foreground transition-colors group-hover:text-foreground sm:text-[15px]">
              {APP_LIST_APPS[name][1]}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
};

const AppRows = registerComponent("AppRows", AppRowsBase);

export { AppRows };
