import type { KeyboardEvent } from "react";
import {
  FLIGHT_PATH_BEND_VERTICAL_PAD,
  FLIGHT_PATH_CORNER_FILLET,
  FLIGHT_PATH_INDENT_STEP,
  FLIGHT_PATH_LABEL_GAP,
  FLIGHT_PATH_MAX_DEPTH,
  FLIGHT_PATH_RAIL_BASE_X,
  FLIGHT_PATH_ROW_PITCH,
  FLIGHT_PATH_TOP_STUB,
} from "@/constants/components/flight-path-toc.const";
import type { IPoint2D, ITocItem } from "../interface";

function clampDepth(depth: number = 0) {
  return Math.max(0, Math.min(FLIGHT_PATH_MAX_DEPTH, depth));
}

function labelInset(depth?: number) {
  return (
    FLIGHT_PATH_RAIL_BASE_X +
    clampDepth(depth) * FLIGHT_PATH_INDENT_STEP +
    FLIGHT_PATH_LABEL_GAP
  );
}

function formatPoint(x: number, y: number) {
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}

function buildFilletedPath(vertices: Array<IPoint2D>, radius: number) {
  const first = vertices[0];
  const last = vertices.at(-1);
  if (!first || !last) {
    return "";
  }
  const cmds = [`M ${formatPoint(first.x, first.y)}`];

  for (let i: number = 1; i < vertices.length - 1; i++) {
    const prev = vertices[i - 1];
    const curr = vertices[i];
    const next = vertices[i + 1];

    const len1 = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const len2 = Math.hypot(next.x - curr.x, next.y - curr.y);
    if (len1 < 0.01 || len2 < 0.01) {
      cmds.push(`L ${formatPoint(curr.x, curr.y)}`);
      continue;
    }

    const u1x = (curr.x - prev.x) / len1;
    const u1y = (curr.y - prev.y) / len1;
    const u2x = (next.x - curr.x) / len2;
    const u2y = (next.y - curr.y) / len2;
    if (u1x * u2x + u1y * u2y > 0.999) {
      cmds.push(`L ${formatPoint(curr.x, curr.y)}`);
      continue;
    }

    const r = Math.min(radius, len1 * 0.45, len2 * 0.45);
    cmds.push(
      `L ${formatPoint(curr.x - u1x * r, curr.y - u1y * r)}`,
      `Q ${formatPoint(curr.x, curr.y)} ${formatPoint(curr.x + u2x * r, curr.y + u2y * r)}`,
    );
  }

  cmds.push(`L ${formatPoint(last.x, last.y)}`);
  return cmds.join(" ");
}

function buildFlightGeometry(items: Array<ITocItem>) {
  if (items.length === 0) {
    return {
      nodes: [],
      pathD: "",
      approxTotalLength: 0,
      svgWidth: 48,
      svgHeight: 40,
    };
  }

  const points = items.map((item, index) => ({
    id: item.id,
    x:
      FLIGHT_PATH_RAIL_BASE_X +
      clampDepth(item.depth) * FLIGHT_PATH_INDENT_STEP,
    y:
      FLIGHT_PATH_TOP_STUB +
      index * FLIGHT_PATH_ROW_PITCH +
      FLIGHT_PATH_ROW_PITCH / 2,
  }));

  const first = points[0];
  const vertices = [
    { x: first.x, y: Math.max(2, first.y - FLIGHT_PATH_TOP_STUB - 6) },
  ];
  let length: number = 0;

  function pushVertex(x: number, y: number) {
    const prev = vertices.at(-1) ?? { x, y };
    length += Math.hypot(x - prev.x, y - prev.y);
    vertices.push({ x, y });
  }

  const nodes = points.map((point, index) => {
    const prev = points[index - 1];
    if (prev && prev.x !== point.x) {
      pushVertex(prev.x, prev.y + FLIGHT_PATH_BEND_VERTICAL_PAD);
      pushVertex(point.x, point.y - FLIGHT_PATH_BEND_VERTICAL_PAD);
    }
    pushVertex(point.x, point.y);
    return { ...point, approxArcLength: length };
  });

  return {
    nodes,
    pathD: buildFilletedPath(vertices, FLIGHT_PATH_CORNER_FILLET),
    approxTotalLength: length,
    svgWidth: Math.max(...points.map((point) => point.x)) + 20,
    svgHeight: (points.at(-1)?.y ?? 0) + FLIGHT_PATH_ROW_PITCH / 2 + 6,
  };
}

function shortestAngleDelta(fromDeg: number, toDeg: number) {
  const diff = ((toDeg - fromDeg + 180) % 360) - 180;
  return diff < -180 ? diff + 360 : diff;
}

function findArcLengthAtY(
  path: SVGPathElement,
  targetY: number,
  totalLength: number,
) {
  let lo: number = 0;
  let hi: number = totalLength;
  for (let i: number = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).y < targetY) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

function formatTwoDigit(n: number) {
  return String(n).padStart(2, "0");
}

function pointAt(path: SVGPathElement, length: number, total: number) {
  return path.getPointAtLength(Math.max(0, Math.min(total, length)));
}

function nextRowIndex(key: string, index: number, last: number) {
  return {
    ArrowDown: index === last ? 0 : index + 1,
    ArrowUp: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }[key];
}

function focusRow(
  event: KeyboardEvent<HTMLElement>,
  list: HTMLUListElement | null,
  index: number,
  last: number,
) {
  const next = nextRowIndex(event.key, index, last);
  if (next === undefined) {
    return;
  }
  event.preventDefault();
  list?.querySelectorAll<HTMLElement>("a, button")[next]?.focus();
}

export {
  buildFlightGeometry,
  findArcLengthAtY,
  focusRow,
  formatTwoDigit,
  labelInset,
  pointAt,
  shortestAngleDelta,
};
