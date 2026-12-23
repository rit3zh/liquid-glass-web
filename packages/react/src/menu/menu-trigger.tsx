import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import type {
  FC,
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  RefObject,
} from "react";
import { createPortal } from "react-dom";
import { BackdropContext } from "../glass";
import { MENU_TRIGGER_MARGIN } from "@liquid-glass/core/constants/menu-anchor";
import type { Backdrop } from "@liquid-glass/core";
import {
  MenuAnchor,
  MenuOverlay,
  resolveMenuConfig,
  resolveTriggerConfig,
} from "@liquid-glass/core/menu";
import type {
  IMenuAnchorOptions,
  IMenuConfig,
  IMenuTriggerConfig,
  TMenuAlignment,
} from "@liquid-glass/core/menu";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { TriggerContext } from "./context";
import { useMenu } from "./hooks/use-menu";
import { useStable } from "./hooks/use-stable";
import type { IMenuContext, IMenuTrigger } from "./interface";

const MenuTriggerBase: FC<IMenuTrigger> = ({
  glass = true,
  cornerRadius,
  openOnPress = true,
  config,
  className,
  children,
  onClick,
  onKeyDown,
  ...props
}: IMenuTrigger &
  React.ComponentProps<typeof MenuTriggerBase>): React.ReactNode &
  React.JSX.Element => {
  const menu: IMenuContext = useMenu("Menu.Trigger");
  const backdrop: RefObject<Backdrop | null> | null =
    useContext(BackdropContext);
  const element: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement | null>(null);
  const canvas: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const slots: RefObject<Array<HTMLDivElement | null>> = useRef<
    Array<HTMLDivElement | null>
  >([]);
  const overlay: RefObject<MenuOverlay | null> = useRef<MenuOverlay | null>(
    null,
  );

  const triggerConfig: IMenuTriggerConfig | undefined = useStable(config);
  const menuConfig: IMenuConfig | undefined = useStable(menu.content?.config);
  const { content, items, scheme, select, openChange }: IMenuContext = menu;
  const width: number | undefined = content?.width;
  const alignment: TMenuAlignment = content?.alignment ?? "auto";
  const fontFamily: string | undefined = content?.fontFamily;
  const options: IMenuAnchorOptions =
    useMemo<IMenuAnchorOptions>((): IMenuAnchorOptions => {
      const resolved: IMenuAnchorOptions = {
        items,
        glass,
        colorScheme: scheme,
        alignment,
        config: resolveMenuConfig(menuConfig),
        triggerConfig: resolveTriggerConfig(triggerConfig),
        onSelect: select,
        onOpenChange: openChange,
        iconElement: (slot: number): HTMLDivElement | null =>
          slots.current[slot] ?? null,
      };
      if (cornerRadius !== undefined) {
        resolved.cornerRadius = cornerRadius;
      }
      if (width !== undefined) {
        resolved.menuWidth = width;
      }
      if (fontFamily !== undefined) {
        resolved.fontFamily = fontFamily;
      }
      return resolved;
    }, [
      items,
      glass,
      cornerRadius,
      scheme,
      alignment,
      width,
      fontFamily,
      menuConfig,
      triggerConfig,
      select,
      openChange,
    ]);
  const latestOptions: RefObject<IMenuAnchorOptions> =
    useRef<IMenuAnchorOptions>(options);
  useLayoutEffect(() => {
    latestOptions.current = options;
  });

  const anchorRef: RefObject<MenuAnchor | null> = menu.anchor;
  useLayoutEffect(() => {
    const el: HTMLDivElement | null = element.current;
    const cv: HTMLCanvasElement | null = canvas.current;
    if (!el || !cv) {
      return;
    }
    const anchor: MenuAnchor = new MenuAnchor(
      el,
      cv,
      (): Backdrop | null => backdrop?.current ?? null,
      latestOptions.current,
    );
    const host: MenuOverlay = MenuOverlay.get();
    overlay.current = host;
    anchorRef.current = anchor;
    const unregister = host.register(anchor);
    return () => {
      unregister();
      if (anchorRef.current === anchor) {
        anchorRef.current = null;
      }
    };
  }, [anchorRef, backdrop]);

  useLayoutEffect(() => {
    const anchor: MenuAnchor | null = anchorRef.current;
    if (anchor && anchor.options !== options) {
      anchor.setOptions(options);
      overlay.current?.refresh(anchor);
      overlay.current?.wake();
    }
  }, [anchorRef, options]);

  const press: HTMLAttributes<HTMLDivElement> = openOnPress
    ? {
        role: "button",
        tabIndex: 0,
        "aria-haspopup": "menu",
        "aria-expanded": menu.open,
      }
    : {};

  return (
    <div
      {...press}
      {...props}
      ref={element}
      data-glass-ignore=""
      data-glass-menu-trigger=""
      className={cn(
        "relative isolate touch-manipulation select-none",
        openOnPress && "cursor-pointer",
        className,
      )}
      onClick={(e: MouseEvent<HTMLDivElement>) => {
        onClick?.(e);
        if (openOnPress && !e.defaultPrevented) {
          menu.handle.open();
        }
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(e);
        if (
          openOnPress &&
          !e.defaultPrevented &&
          e.target === e.currentTarget &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault();
          menu.handle.open();
        }
      }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{
          left: -MENU_TRIGGER_MARGIN,
          top: -MENU_TRIGGER_MARGIN,
          width: `calc(100% + ${MENU_TRIGGER_MARGIN * 2}px)`,
          height: `calc(100% + ${MENU_TRIGGER_MARGIN * 2}px)`,
        }}
      />
      <TriggerContext value={openOnPress}>{children}</TriggerContext>
      {menu.icons.length > 0
        ? createPortal(
            <div
              aria-hidden="true"
              data-glass-ignore=""
              data-glass-menu-icons=""
              className="pointer-events-none fixed top-0 left-[-10000px] flex items-start"
            >
              {menu.icons.map(
                (icon: ReactNode, index: number): React.JSX.Element => (
                  <div
                    key={index}
                    ref={(node: HTMLDivElement | null) => {
                      slots.current[index] = node;
                    }}
                    className="inline-flex"
                  >
                    {icon}
                  </div>
                ),
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
};

const MenuTrigger = registerComponent("Menu.Trigger", MenuTriggerBase);

export { MenuTrigger };
