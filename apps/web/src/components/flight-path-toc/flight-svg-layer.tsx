import { memo } from "react";
import type { FC, SVGAttributes } from "react";
import {
  FLIGHT_PATH_CONTRAIL_SPAN,
  FLIGHT_PATH_NODE_RADIUS,
  FLIGHT_PATH_PLANE_PATH,
} from "@/constants/components/flight-path-toc.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type {
  IComputedNode,
  IFlightGeometry,
  IFlightSvgLayer,
} from "./interface";

const FlightSvgLayerBase: FC<IFlightSvgLayer> = ({
  geometry,
  initialIndex,
  uid,
  showContrail,
  measurePathRef,
  visitedPathRef,
  contrailPathRef,
  contrailGradRef,
  futureCutoutRef,
  planeGroupRef,
  planeCutoutRef,
  nodesGroupRef,
}: IFlightSvgLayer &
  React.ComponentProps<typeof FlightSvgLayerBase>): React.ReactNode &
  React.JSX.Element => {
  const futureMaskId = `toc-future-mask-${uid}`;
  const visitedMaskId = `toc-visited-mask-${uid}`;
  const contrailGradId = `toc-contrail-grad-${uid}`;
  const contrailGlowId = `toc-contrail-glow-${uid}`;

  const {
    nodes,
    pathD,
    approxTotalLength,
    svgWidth,
    svgHeight,
  }: IFlightGeometry = geometry;
  const canvas: SVGAttributes<SVGElement> = {
    x: -20,
    y: -20,
    width: svgWidth + 40,
    height: svgHeight + 40,
  };
  const parked: IComputedNode = nodes[initialIndex] ?? nodes[0];
  const parkedX: number = parked?.x ?? 0;
  const parkedY: number = parked?.y ?? 0;
  const flown: SVGAttributes<SVGPathElement> = {
    strokeDasharray: approxTotalLength,
    strokeDashoffset: approxTotalLength - (parked?.approxArcLength ?? 0),
  };

  return (
    <svg
      aria-hidden="true"
      width={svgWidth}
      height={svgHeight}
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      className="pointer-events-none absolute top-0 left-0 z-10 overflow-visible"
    >
      <defs>
        <linearGradient
          ref={contrailGradRef}
          id={contrailGradId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={parkedY - FLIGHT_PATH_CONTRAIL_SPAN}
          x2="0"
          y2={parkedY}
        >
          <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--foreground)" stopOpacity="1" />
        </linearGradient>

        <filter id={contrailGlowId} filterUnits="userSpaceOnUse" {...canvas}>
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <mask id={futureMaskId} maskUnits="userSpaceOnUse" {...canvas}>
          <rect {...canvas} fill="white" />
          <path
            ref={futureCutoutRef}
            d={pathD}
            fill="none"
            stroke="black"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...flown}
          />
          {nodes.map((node: IComputedNode): React.JSX.Element => (
            <circle
              key={node.id}
              cx={node.x}
              cy={node.y}
              r={FLIGHT_PATH_NODE_RADIUS + 0.5}
              fill="black"
            />
          ))}
          <circle
            ref={planeCutoutRef}
            cx={parkedX}
            cy={parkedY}
            r="10.5"
            fill="black"
          />
        </mask>

        <mask id={visitedMaskId} maskUnits="userSpaceOnUse" {...canvas}>
          <rect {...canvas} fill="white" />
          {nodes.map((node: IComputedNode): React.JSX.Element => (
            <circle
              key={node.id}
              cx={node.x}
              cy={node.y}
              r={FLIGHT_PATH_NODE_RADIUS - 0.4}
              fill="black"
            />
          ))}
        </mask>
      </defs>

      <path ref={measurePathRef} d={pathD} fill="none" stroke="none" />

      <path
        d={pathD}
        fill="none"
        stroke="var(--toc-line-future)"
        strokeWidth="1.5"
        strokeDasharray="4 4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        mask={`url(#${futureMaskId})`}
      />

      <path
        ref={visitedPathRef}
        d={pathD}
        fill="none"
        stroke="var(--toc-line-visited)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        mask={`url(#${visitedMaskId})`}
        {...flown}
      />

      {showContrail && (
        <path
          ref={contrailPathRef}
          d={pathD}
          fill="none"
          stroke={`url(#${contrailGradId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${contrailGlowId})`}
          {...flown}
        />
      )}

      <g ref={nodesGroupRef}>
        {nodes.map((node: IComputedNode, index: number): React.JSX.Element => (
          <circle
            key={node.id}
            cx={node.x}
            cy={node.y}
            r={FLIGHT_PATH_NODE_RADIUS}
            fill={index < initialIndex ? "var(--toc-node-visited)" : "none"}
            stroke={index < initialIndex ? "none" : "var(--toc-node-future)"}
            strokeWidth="1.5"
            opacity={index === initialIndex ? 0 : 1}
            className="transition-opacity duration-150"
          />
        ))}
      </g>

      <g ref={planeGroupRef} transform={`translate(${parkedX}, ${parkedY})`}>
        <path d={FLIGHT_PATH_PLANE_PATH} fill="var(--foreground)" />
      </g>
    </svg>
  );
};

const FlightSvgLayer = registerComponent(
  "FlightSvgLayer",
  memo(FlightSvgLayerBase),
);

export { FlightSvgLayer };
