const DOCS_DRAWER_DESKTOP = "(min-width: 48rem)";

const DOCS_DRAWER_BACKDROP_CLASS =
  "fixed inset-0 z-[90] min-h-dvh bg-black opacity-[calc(var(--dim)*(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-drawer [--dim:0.2] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none dark:[--dim:0.6] supports-[-webkit-touch-callout:none]:absolute";

const DOCS_DRAWER_POPUP_CLASS =
  "no-scrollbar h-full w-[19rem] max-w-[calc(100vw-4.5rem)] [transform:translateX(var(--drawer-swipe-movement-x))] touch-auto overflow-y-auto overscroll-contain rounded-[28px] bg-background p-3 shadow-[0_12px_48px_-8px_rgb(0_0_0/0.22)] outline-none transition-transform duration-450 ease-drawer will-change-transform data-ending-style:[transform:translateX(calc(-100%-1.5rem))] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:[transform:translateX(calc(-100%-1.5rem))] data-swiping:select-none motion-reduce:transition-none dark:bg-surface dark:shadow-none";

export {
  DOCS_DRAWER_BACKDROP_CLASS,
  DOCS_DRAWER_DESKTOP,
  DOCS_DRAWER_POPUP_CLASS,
};
