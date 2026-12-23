import type { HTMLAttributes, KeyboardEvent, RefObject } from "react";

interface ITocItem {
  id: string;
  label: string;
  depth?: number;
  href?: string;
}

interface IFlightPathToc extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  items: Array<ITocItem>;
  activeId?: string;
  defaultActiveId?: string;
  onSelect?: (id: string, item: ITocItem) => void;
  title?: string;
  showHeader?: boolean;
  showProgress?: boolean;
  showContrail?: boolean;
  rotateAlongPath?: boolean;
  enableScrollSpy?: boolean;
}

interface IPoint2D {
  x: number;
  y: number;
}

interface IPathPoint extends IPoint2D {
  id: string;
}

interface IComputedNode extends IPathPoint {
  approxArcLength: number;
}

interface IFlightGeometry {
  nodes: Array<IComputedNode>;
  pathD: string;
  approxTotalLength: number;
  svgWidth: number;
  svgHeight: number;
}

interface IFlightPathRefs {
  measurePathRef: RefObject<SVGPathElement | null>;
  visitedPathRef: RefObject<SVGPathElement | null>;
  contrailPathRef: RefObject<SVGPathElement | null>;
  contrailGradRef: RefObject<SVGLinearGradientElement | null>;
  futureCutoutRef: RefObject<SVGPathElement | null>;
  planeGroupRef: RefObject<SVGGElement | null>;
  planeCutoutRef: RefObject<SVGCircleElement | null>;
  nodesGroupRef: RefObject<SVGGElement | null>;
}

interface IFlightSvgLayer extends IFlightPathRefs {
  geometry: IFlightGeometry;
  initialIndex: number;
  uid: string;
  showContrail: boolean;
}

interface IActiveRowOptions extends Pick<
  IFlightPathToc,
  "activeId" | "defaultActiveId" | "enableScrollSpy" | "items" | "onSelect"
> {
  reducedMotion: boolean;
}

interface IActiveRow {
  currentActiveId: string | undefined;
  activeIndex: number;
  select: (item: ITocItem) => void;
}

interface IFlightPathOptions {
  geometry: IFlightGeometry;
  activeIndex: number;
  showContrail: boolean;
  rotateAlongPath: boolean;
  reducedMotion: boolean;
}

interface IFlightPath {
  initialIndex: number;
  refs: IFlightPathRefs;
}

interface IFlightPathRow {
  item: ITocItem;
  active: boolean;
  onSelect: (item: ITocItem) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

export {
  type IActiveRow,
  type IActiveRowOptions,
  type IComputedNode,
  type IFlightGeometry,
  type IFlightPath,
  type IFlightPathOptions,
  type IFlightPathRefs,
  type IFlightPathRow,
  type IFlightPathToc,
  type IFlightSvgLayer,
  type IPathPoint,
  type IPoint2D,
  type ITocItem,
};
