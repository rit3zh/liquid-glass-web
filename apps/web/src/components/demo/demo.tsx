import { useRef } from "react";
import type { FC, PointerEvent, RefObject } from "react";
import { Switch } from "@liquid-glass/react/switch";
import { useTheme } from "@/hooks/use-theme";
import { holdSelection } from "@liquid-glass/core";
import { cn } from "@liquid-glass/react/utils/cn";
import type { TTheme } from "@/utils/interface";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SchemeContext, StageContext } from "./context";
import { useDemoBackground } from "./hooks/use-demo-background";
import type { IDemo, TDemoScheme } from "./interface";
import { setBackground } from "./utils/demo.util";

const DemoBase: FC<IDemo> = ({
  className,
  children,
  plain = false,
  ...props
}: IDemo & React.ComponentProps<typeof DemoBase>): React.ReactNode &
  React.JSX.Element => {
  const on: boolean = useDemoBackground() && !plain;
  const theme: TTheme = useTheme();
  const scheme: TDemoScheme = on ? "dark" : theme;
  const stage: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );

  return (
    <figure className="my-6">
      <SchemeContext value={scheme}>
        <StageContext value={stage}>
          <div
            ref={stage}
            onPointerDownCapture={(event: PointerEvent<HTMLDivElement>) =>
              holdSelection(event.nativeEvent)
            }
            className={cn(
              "relative flex h-[22rem] items-center justify-center rounded-[24px] select-none",
              on ? "bg-black text-white" : "bg-surface text-foreground",
              className,
            )}
            {...props}
            style={{ colorScheme: scheme, ...props.style }}
          >
            {on ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
                <img
                  src="/media/cat.jpg"
                  alt=""
                  draggable={false}
                  className="size-full object-cover object-[50%_46%] select-none"
                />
              </div>
            ) : null}
            {children}
          </div>
        </StageContext>
      </SchemeContext>
      {plain ? null : (
        <div className="mt-2.5 flex items-center justify-end gap-3 px-1">
          <span
            aria-hidden="true"
            className="text-[13px] text-faint select-none"
          >
            Background
          </span>
          <Switch
            aria-label="Background"
            checked={on}
            onCheckedChange={setBackground}
            colorScheme={theme}
          />
        </div>
      )}
    </figure>
  );
};

const Demo = registerComponent("Demo", DemoBase);

export { Demo };
