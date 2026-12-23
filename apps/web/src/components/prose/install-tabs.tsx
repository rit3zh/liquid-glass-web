import type { FC } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { CodeTabs } from "./code-tabs";
import type { IInstallTabs } from "./interface";
import { installTabs } from "./utils/prose.util";

const InstallTabsBase: FC<IInstallTabs> = ({
  packages,
}: IInstallTabs &
  React.ComponentProps<typeof InstallTabsBase>): React.ReactNode &
  React.JSX.Element => {
  return <CodeTabs tabs={installTabs(packages)} />;
};

const InstallTabs = registerComponent("InstallTabs", InstallTabsBase);

export { InstallTabs };
