import { useEffect, useState } from "react";
import { THEME_GLYPH_SETTLE_MS } from "@/constants/components/theme-glyph.const";

function useSettledKey(dark: boolean) {
  const [key, setKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setKey((previous) => previous + 1),
      THEME_GLYPH_SETTLE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [dark]);

  return key;
}

export { useSettledKey };
