import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { CodeTabs } from "./code-tabs";
import type { IInstallTabs } from "./interface";
import { installTabs } from "./utils/prose.util";

const InstallTabsBase = ({ packages }: IInstallTabs) => {
  return <CodeTabs tabs={installTabs(packages)} />;
};

const InstallTabs = registerComponent("InstallTabs", InstallTabsBase);

export { InstallTabs };
