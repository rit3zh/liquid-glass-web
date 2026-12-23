import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import type { ILevelControl, ILevelDrag } from "../interface";
import { nextLevel } from "../utils/playground.util";

function useLevel(start: number): ILevelControl {
  const [value, setValue] = useState<number>(start);
  const drag: RefObject<ILevelDrag | null> = useRef<ILevelDrag | null>(null);

  const set = (next: number) => setValue(Math.min(Math.max(next, 0), 1));

  return {
    value,
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        y: event.clientY,
        value,
        height: event.currentTarget.offsetHeight,
      };
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (drag.current) {
        set(
          drag.current.value +
            (drag.current.y - event.clientY) / drag.current.height,
        );
      }
    },
    onRelease: () => {
      drag.current = null;
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      const next: number | undefined = nextLevel(event.key, value);
      if (next !== undefined) {
        event.preventDefault();
        set(next);
      }
    },
  };
}

export { useLevel };
