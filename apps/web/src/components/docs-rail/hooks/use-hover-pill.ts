import { useReducedMotion, useSpring } from "motion/react";
import { useRef } from "react";
import type { PointerEvent } from "react";
import {
  DOCS_RAIL_FADE_SPRING,
  DOCS_RAIL_HOVER_SPRING,
} from "@/constants/components/docs-rail.const";
import { isElement } from "@liquid-glass/core/utils/dom";

function useHoverPill() {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const x = useSpring(0, DOCS_RAIL_HOVER_SPRING);
  const y = useSpring(0, DOCS_RAIL_HOVER_SPRING);
  const width = useSpring(0, DOCS_RAIL_HOVER_SPRING);
  const height = useSpring(0, DOCS_RAIL_HOVER_SPRING);
  const opacity = useSpring(0, DOCS_RAIL_FADE_SPRING);

  function follow() {
    if (!listRef.current || !linkRef.current) {
      return;
    }
    const list = listRef.current.getBoundingClientRect();
    const link = linkRef.current.getBoundingClientRect();
    const move = reduced || opacity.get() < 0.05 ? "jump" : "set";
    x[move](link.left - list.left);
    y[move](link.top - list.top);
    width[move](link.width);
    height[move](link.height);
  }

  function hide() {
    linkRef.current = null;
    opacity.set(0);
  }

  function onPointerOver(event: PointerEvent) {
    if (event.pointerType === "touch" || !isElement(event.target)) {
      return;
    }
    if (!event.target.closest("ul")) {
      hide();
      return;
    }
    const link = event.target.closest("a");
    if (!link || link === linkRef.current) {
      return;
    }
    linkRef.current = link;
    follow();
    opacity.set(1);
  }

  return {
    follow,
    listProps: { ref: listRef, onPointerOver, onPointerLeave: hide },
    pillStyle: { x, y, width, height, opacity },
  };
}

export { useHoverPill };
