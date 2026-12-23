import { useEffect } from "react";
import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MissingPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  useEffect(() => {
    document.title = "Not found · Liquid Glass";
  }, []);
  return (
    <div>
      <h1 className="text-[17px] font-semibold tracking-[-0.01em]">
        Not found
      </h1>
      <p className="mt-1 text-muted-foreground">
        There’s no page here.{" "}
        <Link
          href="/docs"
          className="text-foreground underline decoration-border underline-offset-3"
        >
          Start from the overview
        </Link>
        .
      </p>
    </div>
  );
};

const MissingPage = registerComponent("MissingPage", MissingPageBase);

export { MissingPage };
