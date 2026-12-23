import { THEME_META_COLORS, THEME_STORAGE_KEY } from "@/constants/theme.const";
import type { TTheme } from "./interface";
import { storeItem } from "./storage.util";

function subscribeTheme(change: () => void): () => void {
  const observer: MutationObserver = new MutationObserver(change);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function currentTheme(): TTheme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: TTheme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_META_COLORS[theme]);
  storeItem(THEME_STORAGE_KEY, theme);
}

function setTheme(theme: TTheme) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) {
    applyTheme(theme);
    return;
  }
  document.startViewTransition(() => applyTheme(theme));
}

export { currentTheme, setTheme, subscribeTheme };
