import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NotFoundBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <main className="grid h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-5xl font-semibold tracking-[-0.03em]">Not found</h1>
        <p className="mt-3 text-muted-foreground">
          There’s nothing at this address.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-link underline-offset-4 hover:underline"
        >
          Go home
        </Link>
      </div>
    </main>
  );
};

const NotFound = registerComponent("NotFound", NotFoundBase);

export { NotFound };
