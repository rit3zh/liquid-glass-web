import type { ISliderStep } from "../interface";

function nextSliderValue({
  key,
  value,
  min,
  max,
  step,
}: ISliderStep): number | null {
  const span: number = max - min;
  const keyStep: number = step > 0 ? step : span / 100;
  const page: number = Math.max(keyStep, span / 10);
  const deltas: Record<string, number> = {
    ArrowRight: keyStep,
    ArrowUp: keyStep,
    ArrowLeft: -keyStep,
    ArrowDown: -keyStep,
    PageUp: page,
    PageDown: -page,
  };
  let next: number;
  if (key === "Home") {
    next = min;
  } else if (key === "End") {
    next = max;
  } else if (key in deltas) {
    next = value + (deltas[key] ?? 0);
  } else {
    return null;
  }
  next = Math.min(Math.max(next, min), max);
  return step > 0 ? min + Math.round((next - min) / step) * step : next;
}

export { nextSliderValue };
