function isElement(node: unknown): node is Element {
  return (
    typeof node === "object" &&
    node !== null &&
    "nodeType" in node &&
    node.nodeType === 1
  );
}

function isText(node: Node): node is Text {
  return node.nodeType === Node.TEXT_NODE;
}

function isImage(node: Node): node is HTMLImageElement {
  return isElement(node) && node.localName === "img";
}

function isVideo(node: Node): node is HTMLVideoElement {
  return isElement(node) && node.localName === "video";
}

function isCanvas(node: Node): node is HTMLCanvasElement {
  return isElement(node) && node.localName === "canvas";
}

function isSvg(node: Node): node is SVGSVGElement {
  return isElement(node) && node.localName === "svg";
}

function isDetails(node: Node): node is HTMLDetailsElement {
  return isElement(node) && node.localName === "details";
}

function isFocusable(element: Element | null): element is HTMLElement {
  return (
    element !== null &&
    "focus" in element &&
    typeof element.focus === "function"
  );
}

function hasInlineStyle(
  element: Element,
): element is Element & ElementCSSInlineStyle {
  return "style" in element;
}

export {
  hasInlineStyle,
  isCanvas,
  isDetails,
  isElement,
  isFocusable,
  isImage,
  isSvg,
  isText,
  isVideo,
};
