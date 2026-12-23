import { PLAYGROUND_PHOTO_VIEWS } from "@/constants/components/playground.const";

function nextLevel(key: string, value: number): number | undefined {
  const targets: Record<string, number> = {
    ArrowUp: value + 0.05,
    ArrowRight: value + 0.05,
    ArrowDown: value - 0.05,
    ArrowLeft: value - 0.05,
    Home: 0,
    End: 1,
  };
  return targets[key];
}

function turnView(view: number, by: number) {
  return (
    (view + by + PLAYGROUND_PHOTO_VIEWS.length) % PLAYGROUND_PHOTO_VIEWS.length
  );
}

export { nextLevel, turnView };
