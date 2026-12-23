import type { ComponentProps } from "react";

interface ILink extends ComponentProps<"a"> {
  href: string;
}

type TLinkClick = Pick<ILink, "href" | "onClick" | "target">;

export { type ILink, type TLinkClick };
