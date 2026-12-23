import { useCallback } from "react";
import type { Ref, RefCallback, RefObject } from "react";
import { attachRef } from "../utils/react.util";

function useMergedRef<TElement>(
  elementRef: RefObject<TElement | null>,
  ref: Ref<TElement> | undefined,
) {
  return useCallback(
    (node: TElement | null): ReturnType<RefCallback<TElement>> => {
      elementRef.current = node;
      return attachRef(ref, node);
    },
    [elementRef, ref],
  );
}

export { useMergedRef };
