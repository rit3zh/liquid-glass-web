import type { FC } from "react";
import { DocPage } from "@/components/doc-page";
import { Playground } from "@/components/playground";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/playground"
      title="Playground"
      lead="Every piece of glass in one place. Press, drag and pull on anything."
    >
      <Playground />
    </DocPage>
  );
};

const PlaygroundPage = registerComponent("PlaygroundPage", PlaygroundPageBase);

export { PlaygroundPage };
