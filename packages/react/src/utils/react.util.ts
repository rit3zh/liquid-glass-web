import { Children, Fragment, isValidElement } from "react";
import type { FC, ReactElement, ReactNode, Ref, RefCallback } from "react";
import type { IWithChildren, TAnyElement } from "./interface";

function flattenChildren(nodes: ReactNode): Array<TAnyElement> {
  return Children.toArray(nodes).flatMap(
    (node: ReactNode): Array<TAnyElement> => {
      if (!isValidElement<IWithChildren>(node)) {
        return [];
      }
      if (node.type === Fragment) {
        return flattenChildren(node.props.children);
      }
      return [node];
    },
  );
}

function isElementOf<TValue>(
  element: TAnyElement,
  type: FC<TValue>,
): element is TAnyElement & ReactElement<TValue> {
  return element.type === type;
}

function propsOf<TValue>(
  element: TAnyElement,
  type: FC<TValue>,
): TValue | null {
  return isElementOf(element, type) ? element.props : null;
}

function attachRef<TElement>(
  ref: Ref<TElement> | undefined,
  node: TElement | null,
): ReturnType<RefCallback<TElement>> {
  if (typeof ref === "function") {
    return ref(node);
  }
  if (ref) {
    ref.current = node;
  }
}

export { attachRef, flattenChildren, propsOf };
