import { AlignLeft } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useRef } from "react";
import {
  FLIGHT_PATH_ROW_PITCH,
  FLIGHT_PATH_THEME_CSS,
  FLIGHT_PATH_TOP_STUB,
} from "@/constants/components/flight-path-toc.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { FlightPathRow } from "./flight-path-row";
import { FlightSvgLayer } from "./flight-svg-layer";
import { useActiveRow } from "./hooks/use-active-row";
import { useFlightPath } from "./hooks/use-flight-path";
import type { IFlightGeometry, IFlightPathToc } from "./interface";
import {
  buildFlightGeometry,
  focusRow,
  formatTwoDigit,
} from "./utils/flight-path-toc.util";

const FlightPathTocBase = ({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  title = "On this page",
  showHeader = true,
  showProgress = true,
  showContrail = true,
  rotateAlongPath = true,
  enableScrollSpy = false,
  className,
  ...rest
}: IFlightPathToc) => {
  const uid = useId().replaceAll(/[^\w-]/g, "");
  const reducedMotion = Boolean(useReducedMotion());
  const listRef = useRef<HTMLUListElement>(null);
  const geometry = useMemo<IFlightGeometry>(
    () => buildFlightGeometry(items),
    [items],
  );
  const { currentActiveId, activeIndex, select } = useActiveRow({
    items,
    activeId,
    defaultActiveId,
    onSelect,
    enableScrollSpy,
    reducedMotion,
  });
  const { initialIndex, refs } = useFlightPath({
    geometry,
    activeIndex,
    showContrail,
    rotateAlongPath,
    reducedMotion,
  });

  return (
    <nav
      data-flight-toc-root=""
      aria-label={title}
      className={cn("w-full max-w-[300px] tabular-nums select-none", className)}
      {...rest}
    >
      <style>{FLIGHT_PATH_THEME_CSS}</style>

      {showHeader && (
        <div className="mb-3 flex items-center justify-between gap-2 pr-2 pl-[6.5px]">
          <div className="flex items-center gap-[14.5px] text-[13px] tracking-[-0.01em] text-faint">
            <AlignLeft
              className="size-[15px] shrink-0"
              strokeWidth={1.7}
              aria-hidden
            />
            <span>{title}</span>
          </div>

          {showProgress && (
            <div
              aria-hidden
              className="flex items-center gap-0.5 text-[11px] font-medium tracking-wider text-faint"
            >
              <span className="text-foreground">
                {formatTwoDigit(activeIndex + 1)}
              </span>
              <span>/</span>
              <span>{formatTwoDigit(items.length)}</span>
            </div>
          )}
        </div>
      )}

      <div className="relative" style={{ minHeight: geometry.svgHeight }}>
        <FlightSvgLayer
          geometry={geometry}
          initialIndex={initialIndex}
          uid={uid}
          showContrail={showContrail}
          {...refs}
        />

        <ul
          ref={listRef}
          role="list"
          className="relative"
          style={{ paddingTop: FLIGHT_PATH_TOP_STUB }}
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              style={{ height: FLIGHT_PATH_ROW_PITCH }}
              className="flex items-center"
            >
              <FlightPathRow
                item={item}
                active={index === activeIndex && item.id === currentActiveId}
                onSelect={select}
                onKeyDown={(event) =>
                  focusRow(event, listRef.current, index, items.length - 1)
                }
              />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

const FlightPathToc = registerComponent("FlightPathToc", FlightPathTocBase);

export { FlightPathToc };
