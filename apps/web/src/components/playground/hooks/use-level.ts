import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { ILevelDrag } from "../interface";
import { nextLevel } from "../utils/playground.util";

function useLevel(start: number) {
  const [value, setValue] = useState(start);
  const drag = useRef<ILevelDrag>(null);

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
      const next = nextLevel(event.key, value);
      if (next !== undefined) {
        event.preventDefault();
        set(next);
      }
    },
  };
}

export { useLevel };
