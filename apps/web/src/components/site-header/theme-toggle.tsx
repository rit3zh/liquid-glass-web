import { useTheme } from "@/hooks/use-theme";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { setTheme } from "@/utils/theme.util";
import { ThemeGlyph } from "./theme-glyph";

const ThemeToggleBase = () => {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={`Use the ${next} theme`}
      onClick={() => setTheme(next)}
      className="grid size-9 place-items-center rounded-full transition-[scale] duration-200 ease-out-quint [view-transition-name:theme-toggle] active:scale-85"
    >
      <ThemeGlyph dark={theme === "dark"} />
    </button>
  );
};

const ThemeToggle = registerComponent("ThemeToggle", ThemeToggleBase);

export { ThemeToggle };
