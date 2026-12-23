import type { MouseEvent } from "react";
import { navigate } from "@/utils/router.util";
import type { TLinkClick } from "../interface";

function followLink(
  event: MouseEvent<HTMLAnchorElement>,
  { href, onClick, target }: TLinkClick,
) {
  onClick?.(event);
  const modified: boolean =
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (event.defaultPrevented || event.button !== 0 || modified || target) {
    return;
  }
  if (!href.startsWith("/")) {
    return;
  }
  event.preventDefault();
  navigate(href);
}

export { followLink };
