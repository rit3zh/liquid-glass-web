import { Drawer } from "@base-ui/react/drawer";
import type { FC } from "react";
import {
  DOCS_DRAWER_BACKDROP_CLASS,
  DOCS_DRAWER_POPUP_CLASS,
} from "@/constants/components/docs-drawer.const";
import { DOCS_SECTIONS } from "@/constants/docs.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { DocsDrawerLink } from "./docs-drawer-link";
import { useDrawerOpen } from "./hooks/use-drawer-open";
import type { IDocsDrawer } from "./interface";

const DocsDrawerBase: FC<IDocsDrawer> = ({
  pathname,
}: IDocsDrawer & React.ComponentProps<typeof DocsDrawerBase>): React.ReactNode &
  React.JSX.Element => {
  const { open, setOpen } = useDrawerOpen();

  return (
    <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="left">
      <Drawer.Trigger
        aria-label="Open the menu"
        className="-ml-2.5 grid size-10 place-items-center rounded-full transition-[scale] duration-200 ease-out-quint active:scale-85 md:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-[22px]"
        >
          <path d="M4 8.5h16M4 15.5h10" />
        </svg>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop className={DOCS_DRAWER_BACKDROP_CLASS} />
        <Drawer.Viewport className="fixed inset-0 z-[90] flex p-2">
          <Drawer.Popup className={DOCS_DRAWER_POPUP_CLASS}>
            <Drawer.Content>
              <Drawer.Title className="sr-only">Docs</Drawer.Title>
              <nav aria-label="Docs" className="flex flex-col gap-3">
                {DOCS_SECTIONS.map(({ title, icon, pages }) => {
                  const [first] = pages;
                  if (!first) {
                    return null;
                  }
                  const single = pages.length === 1;
                  return (
                    <div key={title}>
                      <DocsDrawerLink
                        page={{ title, href: first.href }}
                        active={single && first.href === pathname}
                        icon={icon}
                      />
                      {single
                        ? null
                        : pages.map((page) => (
                            <DocsDrawerLink
                              key={page.href}
                              page={page}
                              active={page.href === pathname}
                            />
                          ))}
                    </div>
                  );
                })}
              </nav>
              <Drawer.Close className="sr-only">Close the menu</Drawer.Close>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
};

const DocsDrawer = registerComponent("DocsDrawer", DocsDrawerBase);

export { DocsDrawer };
