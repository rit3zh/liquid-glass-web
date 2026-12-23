import { hasInlineStyle } from "../../utils/dom.util";
import type { ISiblingOrder } from "../interface";

function movesInline(element: Element): boolean {
  if (!hasInlineStyle(element)) {
    return false;
  }
  const { transform, translate, rotate, scale }: CSSStyleDeclaration =
    element.style;
  return [transform, translate, rotate, scale].some(Boolean);
}

function isEmptyRect(rect: DOMRect): boolean {
  return (
    rect.width <= 0 || rect.height <= 0 || (rect.width <= 1 && rect.height <= 1)
  );
}

function isPinned(style: CSSStyleDeclaration): boolean {
  const position: string = style.position;
  return position === "fixed" || position === "sticky";
}

function isLoose(element: Element, style: CSSStyleDeclaration): boolean {
  return (
    style.animationName !== "none" ||
    (style.backgroundImage !== "none" &&
      style.backgroundAttachment.includes("fixed")) ||
    movesInline(element)
  );
}

function siblingOrder(
  style: CSSStyleDeclaration,
  inFlexOrGrid: boolean,
): ISiblingOrder {
  const positioned: boolean = style.position !== "static";
  const z: number =
    (positioned || inFlexOrGrid) && style.zIndex !== "auto"
      ? Number.parseInt(style.zIndex, 10) || 0
      : 0;
  if (z) {
    return { layer: z < 0 ? 0 : 3, z };
  }
  const stacks: boolean =
    positioned ||
    style.opacity !== "1" ||
    style.transform !== "none" ||
    style.filter !== "none" ||
    style.isolation === "isolate" ||
    (style.backdropFilter || "none") !== "none";
  return { layer: stacks ? 2 : 1, z: 0 };
}

export { isEmptyRect, isLoose, isPinned, siblingOrder };
