import type { FC } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocHeading } from "./interface";

const DocHeadingBase: FC<IDocHeading> = ({
  id,
  children,
}: IDocHeading & React.ComponentProps<typeof DocHeadingBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <h2 id={id} data-doc-heading="" className="group">
      <a href={`#${id}`} className="doc-anchor">
        {children}
      </a>
    </h2>
  );
};

const DocHeading = registerComponent("DocHeading", DocHeadingBase);

export { DocHeading };
