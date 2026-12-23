import { isElement } from "./dom.util";

let release: (() => void) | null = null;

function capturePointer(element: Element, pointerId: number): boolean {
  try {
    element.setPointerCapture(pointerId);
    return true;
  } catch {
    return false;
  }
}

function holdSelection(event: PointerEvent) {
  const inField: boolean = event
    .composedPath()
    .some(
      (node: EventTarget): boolean =>
        isElement(node) && node.matches("input, textarea, [contenteditable]"),
    );
  if (event.button !== 0 || inField) {
    return;
  }
  release?.();
  const stop: AbortController = new AbortController();
  const { signal }: AbortController = stop;
  release = () => {
    stop.abort();
    release = null;
  };
  document.addEventListener("selectstart", (e: Event) => e.preventDefault(), {
    signal,
    capture: true,
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    window.addEventListener(
      type,
      (e: PointerEvent) => {
        if (e.pointerId === event.pointerId) {
          release?.();
        }
      },
      { signal, capture: true },
    );
  }
  window.addEventListener("blur", () => release?.(), { signal });
}

export { capturePointer, holdSelection };
