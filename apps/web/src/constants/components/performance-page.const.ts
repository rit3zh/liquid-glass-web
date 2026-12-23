import type { IPropDefinition } from "@/components/prose/interface";

const PERFORMANCE_PAGE_LIVE_CODE = `<GlassLens live className="size-32 rounded-full" style={{ transform }} />`;

const PERFORMANCE_PAGE_MEASURING_CODE = `import { useGlassStats } from '@liquid-glass/react';

function Stats() {
  const stats = useGlassStats();
  if (!stats) return null;
  return <pre>{stats.fps} fps · {stats.draws} draws/s · {stats.cpu.toFixed(1)} ms</pre>;
}`;

const PERFORMANCE_PAGE_MEASURING_PROPS: Array<IPropDefinition> = [
  {
    name: "fps",
    type: "number",
    description: "Frames per second the engine ran. 0 while asleep.",
  },
  { name: "draws", type: "number", description: "Glass draws per second." },
  {
    name: "uploads",
    type: "number",
    description: "Backdrop uploads to the GPU per second.",
  },
  {
    name: "cpu",
    type: "number",
    description: "Average CPU time per engine frame, ms.",
  },
  { name: "views", type: "number", description: "Glass views registered." },
];

export {
  PERFORMANCE_PAGE_LIVE_CODE,
  PERFORMANCE_PAGE_MEASURING_CODE,
  PERFORMANCE_PAGE_MEASURING_PROPS,
};
