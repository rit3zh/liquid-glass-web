import { useEffect, useState } from "react";
import { GlassEngine } from "@liquid-glass/core";
import type { IGlassStats } from "@liquid-glass/core";

function useGlassStats(): IGlassStats | null {
  const [stats, setStats] = useState<IGlassStats | null>(null);
  useEffect(() => GlassEngine.get()?.subscribe(setStats), []);
  return stats;
}

export { useGlassStats };
