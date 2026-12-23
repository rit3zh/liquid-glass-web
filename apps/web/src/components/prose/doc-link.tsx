import { Link } from "@/components/ui/link";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocLink } from "./interface";

const DocLinkBase = ({ href, children }: IDocLink) => {
  if (href.startsWith("/")) {
    return <Link href={href}>{children}</Link>;
  }
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
};

const DocLink = registerComponent("DocLink", DocLinkBase);

export { DocLink };
