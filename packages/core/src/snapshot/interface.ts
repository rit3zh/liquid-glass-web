import type { IPosition, IRect } from "../interface";

type TDrawable = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;

type TRadius = number | Array<IPosition>;

type TPoint = [x: number, y: number];

type TCornerName = "BottomLeft" | "BottomRight" | "TopLeft" | "TopRight";

type TSideName = "Bottom" | "Left" | "Right" | "Top";

type TRampStop = [position: number, color: string];

type TBackgroundImage = IUrlImage | TGradient;

type TGradient = ILinearGradient | IRadialGradient;

type TSnapshotChild = ISnapshotElement | ISnapshotText;

interface ICorner {
  left: number;
  top: number;
}

interface IBounds extends ICorner {
  right: number;
  bottom: number;
}

interface IVerdict {
  key: string;
  ok: boolean;
}

interface ISvgImage {
  key: string;
  image: HTMLImageElement;
}

interface ILocale {
  of: string;
  is: string | undefined;
}

interface IUrlImage {
  kind: "url";
  src: string;
}

interface IGradientStop {
  color: string;
  at: number | null;
  px: boolean;
}

interface IGradientBase {
  repeating: boolean;
  stops: Array<IGradientStop>;
}

interface ILinearGradient extends IGradientBase {
  kind: "linear";
  angle: number;
  corner: string;
}

interface IRadialGradient extends IGradientBase {
  kind: "radial";
  circle: boolean;
  extent: string;
  size: Array<string>;
  at: string;
}

interface ILinearDirection {
  angle: number;
  corner: string;
  given: boolean;
}

interface IRamp {
  from: number;
  to: number;
  stops: Array<TRampStop>;
}

interface IBorderSide {
  width: number;
  line: string;
  color: string;
}

interface IBackgroundPaint {
  style: CSSStyleDeclaration;
  area: IRect;
  bounds: IRect;
  onStale: VoidFunction | undefined;
}

interface IFittedPaint {
  source: TDrawable;
  width: number;
  height: number;
  box: IRect;
  radius: TRadius;
  style: CSSStyleDeclaration;
}

interface ISvgPaint {
  svg: SVGSVGElement;
  color: string;
  box: IRect;
  onStale: VoidFunction | undefined;
  cacheKey: string;
}

interface ITextPaint {
  node: Text;
  style: CSSStyleDeclaration;
  origin: ICorner;
  lang: string | undefined;
  range: Range;
  isVisible: (rect: DOMRect) => boolean;
}

interface IDeferredElement {
  element: Element;
  opacity: number;
}

interface ISiblingOrder {
  layer: number;
  z: number;
}

interface ISnapshotElement extends ISiblingOrder {
  kind: "element";
  element: Element;
  style: CSSStyleDeclaration;
  rect: DOMRect | undefined;
}

interface ISnapshotText extends ISiblingOrder {
  kind: "text";
  node: Text;
}

interface IPaintedElement {
  element: Element;
  style: CSSStyleDeclaration;
  display: string;
  opacity: number;
}

interface IPaintedBox extends IPaintedElement {
  rect: DOMRect;
  box: IRect;
}

interface IFoundLayers {
  pinned: Array<Element>;
  touched: boolean;
  loose: boolean;
}

interface ISnapshotOptions {
  origin: ICorner;
  region?: IBounds;
  pinnedIn?: IBounds;
  skip?: (element: Element) => boolean;
  onStale?: VoidFunction;
  cacheKey?: string;
  found?: IFoundLayers;
}

export {
  type IBackgroundPaint,
  type IBorderSide,
  type IBounds,
  type ICorner,
  type IDeferredElement,
  type IFittedPaint,
  type IFoundLayers,
  type IGradientStop,
  type ILinearDirection,
  type ILinearGradient,
  type ILocale,
  type IPaintedBox,
  type IPaintedElement,
  type IRadialGradient,
  type IRamp,
  type ISiblingOrder,
  type ISnapshotOptions,
  type ISvgImage,
  type ISvgPaint,
  type ITextPaint,
  type IVerdict,
  type TBackgroundImage,
  type TCornerName,
  type TDrawable,
  type TGradient,
  type TPoint,
  type TRadius,
  type TRampStop,
  type TSideName,
  type TSnapshotChild,
};
