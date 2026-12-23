import { Moon, Sun } from "lucide-react";
import type { FC } from "react";
import { IconSwap } from "@/components/ui/icon-swap";
import { useTheme } from "@/hooks/use-theme";
import type { TTheme } from "@/utils/interface";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { setTheme } from "@/utils/theme.util";

const ThemeToggleBase: FC = (): React.ReactNode & React.JSX.Element => {
  const theme: TTheme = useTheme();
  const next: TTheme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={`Use the ${next} theme`}
      onClick={() => setTheme(next)}
      className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
    >
      <IconSwap
        turn
        swapped={theme === "dark"}
        from={<Sun className="size-4" strokeWidth={1.75} />}
        to={<Moon className="size-4" strokeWidth={1.75} />}
      />
    </button>
  );
};

const ThemeToggle = registerComponent("ThemeToggle", ThemeToggleBase);

export { ThemeToggle };
