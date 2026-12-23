import type { FC } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiteMarkBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <span aria-hidden="true" className="relative block size-4">
      <span className="absolute inset-0 rounded-full bg-foreground" />
      <span className="absolute top-[3px] left-[3px] size-[5px] rounded-full bg-background opacity-80" />
    </span>
  );
};

const SiteMark = registerComponent("SiteMark", SiteMarkBase);

export { SiteMark };
