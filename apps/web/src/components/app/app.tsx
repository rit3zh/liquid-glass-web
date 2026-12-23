import { MotionConfig } from "motion/react";
import { Suspense } from "react";
import type { FC } from "react";
import { HomePage } from "@/components/home-page";
import { usePathname } from "@/hooks/use-pathname";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { LazyDocsLayout } from "./lazy-docs-layout";
import { NotFound } from "./not-found";
import { loadDocs } from "./utils/app.util";

const AppBase: FC = (): React.ReactNode & React.JSX.Element => {
  const pathname: string = usePathname();

  let page: React.JSX.Element = <NotFound />;
  if (pathname === "/") {
    page = <HomePage onIdle={loadDocs} />;
  } else if (pathname === "/docs" || pathname.startsWith("/docs/")) {
    page = (
      <Suspense fallback={null}>
        <LazyDocsLayout pathname={pathname} />
      </Suspense>
    );
  }

  return <MotionConfig reducedMotion="user">{page}</MotionConfig>;
};

const App = registerComponent("App", AppBase);

export { App };
