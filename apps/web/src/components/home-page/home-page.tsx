import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import type { FC, RefObject } from "react";
import { GlassBackdrop, MotionGlassLens } from "@liquid-glass/react";
import { Link } from "@/components/ui/link";
import {
  HOME_IDLE_DELAY_MS,
  HOME_LOUPE_DRAG_TRANSITION,
  HOME_LOUPE_HIDDEN,
  HOME_LOUPE_PRESSED,
  HOME_LOUPE_SHOWN,
  HOME_LOUPE_STYLE,
  HOME_LOUPE_TRANSITION,
} from "@/constants/components/home-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IHomePage } from "./interface";

const HomePageBase: FC<IHomePage> = ({
  onIdle,
}: IHomePage & React.ComponentProps<typeof HomePageBase>): React.ReactNode &
  React.JSX.Element => {
  const page: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );

  useEffect(() => {
    document.title = "Liquid Glass";
  }, []);

  useEffect(() => {
    if (!onIdle) {
      return;
    }
    const timer: number = window.setTimeout(
      () => void onIdle(),
      HOME_IDLE_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [onIdle]);

  return (
    <GlassBackdrop
      ref={page}
      className="relative h-dvh min-h-[34rem] overflow-hidden bg-background text-foreground"
    >
      <main className="flex h-full flex-col items-center justify-center px-6 pb-[6vh] text-center">
        <div className="relative">
          <h1 className="text-[clamp(3.5rem,12.5vw,10.5rem)] leading-[0.95] font-semibold tracking-[-0.045em] select-none">
            Liquid Glass
          </h1>
          <MotionGlassLens
            variant="loupe"
            live
            drag
            dragConstraints={page}
            dragElastic={0.08}
            dragTransition={HOME_LOUPE_DRAG_TRANSITION}
            initial={HOME_LOUPE_HIDDEN}
            animate={HOME_LOUPE_SHOWN}
            whileTap={HOME_LOUPE_PRESSED}
            transition={HOME_LOUPE_TRANSITION}
            aria-hidden="true"
            style={HOME_LOUPE_STYLE}
            className="absolute top-[calc(50%-var(--loupe)/2)] left-[calc(62%-var(--loupe)/2)] size-(--loupe) cursor-grab touch-none rounded-full active:cursor-grabbing"
          />
        </div>
        <p className="mt-6 text-[clamp(1.1875rem,2.1vw,1.625rem)] leading-snug font-medium tracking-[-0.015em] text-muted-foreground select-none">
          Light that bends. Now on the web.
        </p>
        <Link
          href="/docs"
          className="mt-9 inline-flex items-center text-[17px] text-link underline-offset-4 hover:underline"
        >
          Read the docs
          <ChevronRight
            aria-hidden="true"
            className="mt-px size-[18px]"
            strokeWidth={2}
          />
        </Link>
      </main>
    </GlassBackdrop>
  );
};

const HomePage = registerComponent("HomePage", HomePageBase);

export { HomePage };
