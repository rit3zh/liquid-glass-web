import type { FC, HTMLAttributes } from "react";
import { FLIGHT_PATH_ROW_HEIGHT } from "@/constants/components/flight-path-toc.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IFlightPathRow } from "./interface";
import { labelInset } from "./utils/flight-path-toc.util";

const FlightPathRowBase: FC<IFlightPathRow> = ({
  item,
  active,
  onSelect,
  onKeyDown,
}: IFlightPathRow &
  React.ComponentProps<typeof FlightPathRowBase>): React.ReactNode &
  React.JSX.Element => {
  const current: "page" | "location" =
    item.href && !item.href.startsWith("#") ? "page" : "location";
  const row: Pick<
    HTMLAttributes<HTMLElement>,
    | "aria-current"
    | "children"
    | "className"
    | "onClick"
    | "onKeyDown"
    | "style"
  > = {
    "aria-current": active ? current : undefined,
    onClick: () => onSelect(item),
    onKeyDown,
    style: {
      height: FLIGHT_PATH_ROW_HEIGHT,
      paddingLeft: labelInset(item.depth),
      paddingRight: 8,
    },
    className: cn(
      "flex w-full items-center rounded-lg text-left text-[13px] tracking-[-0.012em] -outline-offset-2 transition-colors duration-150",
      active
        ? "text-foreground"
        : "text-faint hover:text-foreground focus-visible:text-foreground",
    ),
    children: <span className="truncate">{item.label}</span>,
  };

  return item.href ? (
    <a href={item.href} {...row} />
  ) : (
    <button type="button" {...row} />
  );
};

const FlightPathRow = registerComponent("FlightPathRow", FlightPathRowBase);

export { FlightPathRow };
