import { useMotionValue, useSpring } from "motion/react";
import type { MotionValue } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RefObject } from "react";
import {
  FLIGHT_PATH_CONTRAIL_SPAN,
  FLIGHT_PATH_FLIGHT_SPRING,
  FLIGHT_PATH_HEADING_SPRING,
} from "@/constants/components/flight-path-toc.const";
import type {
  IComputedNode,
  IFlightPath,
  IFlightPathOptions,
} from "../interface";
import {
  findArcLengthAtY,
  pointAt,
  shortestAngleDelta,
} from "../utils/flight-path-toc.util";

function useFlightPath({
  geometry,
  activeIndex,
  showContrail,
  rotateAlongPath,
  reducedMotion,
}: IFlightPathOptions): IFlightPath {
  const [initialIndex] = useState<number>(activeIndex);

  const targetLength: MotionValue<number> = useMotionValue<number>(
    geometry.nodes[activeIndex]?.approxArcLength ?? 0,
  );
  const flightLength: MotionValue<number> = useSpring(
    targetLength,
    FLIGHT_PATH_FLIGHT_SPRING,
  );
  const targetAngle: MotionValue<number> = useMotionValue<number>(0);
  const heading: MotionValue<number> = useSpring(
    targetAngle,
    FLIGHT_PATH_HEADING_SPRING,
  );

  const measurePathRef: RefObject<SVGPathElement | null> =
    useRef<SVGPathElement>(null);
  const visitedPathRef: RefObject<SVGPathElement | null> =
    useRef<SVGPathElement>(null);
  const contrailPathRef: RefObject<SVGPathElement | null> =
    useRef<SVGPathElement>(null);
  const contrailGradRef: RefObject<SVGLinearGradientElement | null> =
    useRef<SVGLinearGradientElement>(null);
  const futureCutoutRef: RefObject<SVGPathElement | null> =
    useRef<SVGPathElement>(null);
  const planeGroupRef: RefObject<SVGGElement | null> =
    useRef<SVGGElement>(null);
  const planeCutoutRef: RefObject<SVGCircleElement | null> =
    useRef<SVGCircleElement>(null);
  const nodesGroupRef: RefObject<SVGGElement | null> =
    useRef<SVGGElement>(null);

  const arcLengthsRef: RefObject<Array<number>> = useRef<Array<number>>([]);
  const directionRef: RefObject<1 | -1> = useRef<1 | -1>(1);
  const unwrappedAngleRef: RefObject<number> = useRef<number>(0);
  const mountedRef: RefObject<boolean> = useRef<boolean>(false);

  const turnTo = useCallback(
    (degrees: number) => {
      unwrappedAngleRef.current += shortestAngleDelta(
        unwrappedAngleRef.current,
        degrees,
      );
      if (reducedMotion) {
        targetAngle.jump(unwrappedAngleRef.current);
        heading.jump(unwrappedAngleRef.current);
      } else {
        targetAngle.set(unwrappedAngleRef.current);
      }
    },
    [heading, reducedMotion, targetAngle],
  );

  const draw = useCallback(
    (length: number, angle: number) => {
      const path: SVGPathElement | null = measurePathRef.current;
      const total: number = path?.getTotalLength() ?? 0;
      if (!path || total <= 0) {
        return;
      }

      const flown: number = Math.max(0, Math.min(total, length));
      const { x, y }: DOMPoint = path.getPointAtLength(flown);

      const speed: number = Math.abs(flightLength.getVelocity());
      const lift: number = reducedMotion
        ? 1
        : 1 + Math.min(0.08, (speed / 850) * 0.08);
      planeGroupRef.current?.setAttribute(
        "transform",
        `translate(${x.toFixed(2)}, ${y.toFixed(2)})` +
          (rotateAlongPath
            ? ` rotate(${angle.toFixed(2)}) scale(${lift.toFixed(3)})`
            : ""),
      );
      planeCutoutRef.current?.setAttribute("cx", x.toFixed(2));
      planeCutoutRef.current?.setAttribute("cy", y.toFixed(2));

      for (const ref of [visitedPathRef, futureCutoutRef, contrailPathRef]) {
        ref.current?.setAttribute("stroke-dasharray", total.toFixed(2));
        ref.current?.setAttribute(
          "stroke-dashoffset",
          (total - flown).toFixed(2),
        );
      }
      contrailGradRef.current?.setAttribute(
        "y1",
        (y - FLIGHT_PATH_CONTRAIL_SPAN).toFixed(2),
      );
      contrailGradRef.current?.setAttribute("y2", y.toFixed(2));

      const circles: Array<never> | HTMLCollection =
        nodesGroupRef.current?.children ?? [];
      for (let index: number = 0; index < circles.length; index++) {
        const circle: Element = circles[index];
        const ahead: number = (arcLengthsRef.current[index] ?? 0) - flown;
        const visited: boolean = ahead < 0;
        circle.setAttribute("opacity", Math.abs(ahead) < 8.5 ? "0" : "1");
        circle.setAttribute(
          "fill",
          visited ? "var(--toc-node-visited)" : "none",
        );
        circle.setAttribute(
          "stroke",
          visited ? "none" : "var(--toc-node-future)",
        );
      }
    },
    [flightLength, reducedMotion, rotateAlongPath],
  );

  useLayoutEffect(() => {
    const path: SVGPathElement | null = measurePathRef.current;
    const total: number = path?.getTotalLength() ?? 0;
    if (!path || total <= 0) {
      return;
    }

    arcLengthsRef.current = geometry.nodes.map((node: IComputedNode): number =>
      findArcLengthAtY(path, node.y, total),
    );

    if (!mountedRef.current) {
      mountedRef.current = true;
      const start: number = arcLengthsRef.current[initialIndex] ?? 0;
      targetLength.jump(start);
      flightLength.jump(start);
    }
    draw(flightLength.get(), heading.get());
  }, [
    geometry,
    showContrail,
    draw,
    flightLength,
    heading,
    initialIndex,
    targetLength,
  ]);

  useEffect(() => {
    const steer = (length: number) => {
      const path: SVGPathElement | null = measurePathRef.current;
      if (rotateAlongPath && path) {
        const remaining: number = targetLength.get() - length;
        const velocity: number = flightLength.getVelocity();

        if (Math.abs(remaining) > 3.5 || Math.abs(velocity) > 25) {
          const direction: number =
            (Math.abs(velocity) > 10
              ? Math.sign(velocity)
              : Math.sign(remaining)) || directionRef.current;
          const total: number = path.getTotalLength();
          const behind: DOMPoint = pointAt(path, length - direction * 2, total);
          const ahead: DOMPoint = pointAt(path, length + direction * 5, total);
          const dx: number = ahead.x - behind.x;
          const dy: number = ahead.y - behind.y;
          if (Math.hypot(dx, dy) > 0.05) {
            turnTo((Math.atan2(dy, dx) * 180) / Math.PI - 90);
          }
        } else {
          turnTo(directionRef.current === -1 ? 180 : 0);
        }
      }
      draw(length, heading.get());
    };

    const stopLength: VoidFunction = flightLength.on("change", steer);
    const stopHeading: VoidFunction = heading.on("change", (angle: number) =>
      draw(flightLength.get(), angle),
    );
    return () => {
      stopLength();
      stopHeading();
    };
  }, [draw, flightLength, heading, rotateAlongPath, targetLength, turnTo]);

  useEffect(() => {
    const target: number = arcLengthsRef.current[activeIndex];
    if (target === undefined) {
      return;
    }

    const distance: number = target - flightLength.get();
    if (Math.abs(distance) > 1) {
      directionRef.current = distance < 0 ? -1 : 1;
    }
    turnTo(rotateAlongPath && directionRef.current === -1 ? 180 : 0);

    if (reducedMotion) {
      targetLength.jump(target);
      flightLength.jump(target);
      draw(target, unwrappedAngleRef.current);
    } else {
      targetLength.set(target);
    }
  }, [
    activeIndex,
    draw,
    flightLength,
    geometry,
    reducedMotion,
    rotateAlongPath,
    targetLength,
    turnTo,
  ]);

  return {
    initialIndex,
    refs: {
      measurePathRef,
      visitedPathRef,
      contrailPathRef,
      contrailGradRef,
      futureCutoutRef,
      planeGroupRef,
      planeCutoutRef,
      nodesGroupRef,
    },
  };
}

export { useFlightPath };
