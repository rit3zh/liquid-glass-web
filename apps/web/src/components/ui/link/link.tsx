import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ILink } from "./interface";
import { followLink } from "./utils/link.util";

const LinkBase = ({ href, onClick, target, ...props }: ILink) => {
  return (
    <a
      href={href}
      target={target}
      onClick={(event) => followLink(event, { href, onClick, target })}
      {...props}
    />
  );
};

const Link = registerComponent("Link", LinkBase);

export { Link };
