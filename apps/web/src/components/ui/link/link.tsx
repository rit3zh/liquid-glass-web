import type { FC, MouseEvent } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ILink } from "./interface";
import { followLink } from "./utils/link.util";

const LinkBase: FC<ILink> = ({
  href,
  onClick,
  target,
  ...props
}: ILink & React.ComponentProps<typeof LinkBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <a
      href={href}
      target={target}
      onClick={(event: MouseEvent<HTMLAnchorElement>) =>
        followLink(event, { href, onClick, target })
      }
      {...props}
    />
  );
};

const Link = registerComponent("Link", LinkBase);

export { Link };
