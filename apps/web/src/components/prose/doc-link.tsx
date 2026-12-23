import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocLink } from "./interface";

const DocLinkBase: FC<IDocLink> = ({
  href,
  children,
}: IDocLink & React.ComponentProps<typeof DocLinkBase>): React.ReactNode &
  React.JSX.Element => {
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
