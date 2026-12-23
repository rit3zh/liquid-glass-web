import { useMotionValue, useSpring } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  FLIGHT_PATH_CONTRAIL_SPAN,
  FLIGHT_PATH_FLIGHT_SPRING,
  FLIGHT_PATH_HEADING_SPRING,
} from "@/constants/components/flight-path-toc.const";
import type { IFlightPathOptions } from "../interface";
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
}: IFlightPathOptions) {
  const [initialIndex] = useState(activeIndex);

  const targetLength = useMotionValue(
    geometry.nodes[activeIndex]?.approxArcLength ?? 0,
  );
  const flightLength = useSpring(targetLength, FLIGHT_PATH_FLIGHT_SPRING);
  const targetAngle = useMotionValue(0);
  const heading = useSpring(targetAngle, FLIGHT_PATH_HEADING_SPRING);

  const measurePathRef = useRef<SVGPathElement>(null);
  const visitedPathRef = useRef<SVGPathElement>(null);
  const contrailPathRef = useRef<SVGPathElement>(null);
  const contrailGradRef = useRef<SVGLinearGradientElement>(null);
  const futureCutoutRef = useRef<SVGPathElement>(null);
  const planeGroupRef = useRef<SVGGElement>(null);
  const planeCutoutRef = useRef<SVGCircleElement>(null);
  const nodesGroupRef = useRef<SVGGElement>(null);

  const arcLengthsRef = useRef<Array<number>>([]);
  const directionRef = useRef<1 | -1>(1);
  const unwrappedAngleRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(false);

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
      const path = measurePathRef.current;
      const total = path?.getTotalLength() ?? 0;
      if (!path || total <= 0) {
        return;
      }

      const flown = Math.max(0, Math.min(total, length));
      const { x, y } = path.getPointAtLength(flown);

      const speed = Math.abs(flightLength.getVelocity());
      const lift = reducedMotion ? 1 : 1 + Math.min(0.08, (speed / 850) * 0.08);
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

      const circles = nodesGroupRef.current?.children ?? [];
      for (let index: number = 0; index < circles.length; index++) {
        const circle = circles[index];
        const ahead = (arcLengthsRef.current[index] ?? 0) - flown;
        const visited = ahead < 0;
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
    const path = measurePathRef.current;
    const total = path?.getTotalLength() ?? 0;
    if (!path || total <= 0) {
      return;
    }

    arcLengthsRef.current = geometry.nodes.map((node) =>
      findArcLengthAtY(path, node.y, total),
    );

    if (!mountedRef.current) {
      mountedRef.current = true;
      const start = arcLengthsRef.current[initialIndex] ?? 0;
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
      const path = measurePathRef.current;
      if (rotateAlongPath && path) {
        const remaining = targetLength.get() - length;
        const velocity = flightLength.getVelocity();

        if (Math.abs(remaining) > 3.5 || Math.abs(velocity) > 25) {
          const direction =
            (Math.abs(velocity) > 10
              ? Math.sign(velocity)
              : Math.sign(remaining)) || directionRef.current;
          const total = path.getTotalLength();
          const behind = pointAt(path, length - direction * 2, total);
          const ahead = pointAt(path, length + direction * 5, total);
          const dx = ahead.x - behind.x;
          const dy = ahead.y - behind.y;
          if (Math.hypot(dx, dy) > 0.05) {
            turnTo((Math.atan2(dy, dx) * 180) / Math.PI - 90);
          }
        } else {
          turnTo(directionRef.current === -1 ? 180 : 0);
        }
      }
      draw(length, heading.get());
    };

    const stopLength = flightLength.on("change", steer);
    const stopHeading = heading.on("change", (angle) =>
      draw(flightLength.get(), angle),
    );
    return () => {
      stopLength();
      stopHeading();
    };
  }, [draw, flightLength, heading, rotateAlongPath, targetLength, turnTo]);

  useEffect(() => {
    const target = arcLengthsRef.current[activeIndex];
    if (target === undefined) {
      return;
    }

    const distance = target - flightLength.get();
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
