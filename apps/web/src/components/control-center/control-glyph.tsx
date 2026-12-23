import { motion } from "motion/react";
import { useId } from "react";
import {
  CONTROL_GLYPH_MASK,
  CONTROL_GLYPH_SLASH,
  CONTROL_GLYPH_SLASH_REACH,
  CONTROL_GLYPH_SLASH_WIDTH,
  CONTROL_GLYPH_TRACE,
  CONTROL_GLYPH_UNDERLAY,
} from "@/constants/components/control-glyph.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IControlGlyph } from "./interface";
import { diagonal } from "./utils/control-center.util";

const ControlGlyphBase = ({ symbol, on }: IControlGlyph) => {
  const id = useId();
  const { width, height, parts, eraser, slash, over, trace } = symbol;
  const cut = `${id}cut`;
  const reveal = `${id}reveal`;
  const draw = `${id}draw`;

  return (
    <motion.svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={`${width / 100}em`}
      height={`${height / 100}em`}
      fill="currentColor"
      initial={false}
      animate={on ? "on" : "off"}
      className="overflow-visible"
    >
      {slash ? (
        <mask id={reveal} {...CONTROL_GLYPH_MASK}>
          <motion.path
            d={diagonal(slash, CONTROL_GLYPH_SLASH_REACH)}
            fill="none"
            stroke="#fff"
            strokeWidth={CONTROL_GLYPH_SLASH_WIDTH}
            variants={CONTROL_GLYPH_SLASH}
          />
        </mask>
      ) : null}
      {eraser ? (
        <mask id={cut} {...CONTROL_GLYPH_MASK}>
          <rect {...CONTROL_GLYPH_MASK} fill="#fff" />
          <g mask={slash ? `url(#${reveal})` : undefined}>
            <path d={eraser} fill="#000" />
          </g>
        </mask>
      ) : null}
      {trace ? (
        <mask id={draw} {...CONTROL_GLYPH_MASK}>
          <motion.rect
            {...CONTROL_GLYPH_MASK}
            fill="#fff"
            variants={CONTROL_GLYPH_UNDERLAY}
          />
          <motion.path
            d={trace.d}
            fill="none"
            stroke="#fff"
            strokeWidth={trace.width}
            strokeLinejoin="round"
            variants={CONTROL_GLYPH_TRACE}
          />
        </mask>
      ) : null}
      <g mask={eraser ? `url(#${cut})` : undefined}>
        <g mask={trace ? `url(#${draw})` : undefined}>
          {parts.map((part, index) => (
            <motion.path key={index} {...part} />
          ))}
        </g>
      </g>
      {over?.map((part, index) => (
        <motion.path key={index} {...part} />
      ))}
      {slash ? <path d={slash} mask={`url(#${reveal})`} /> : null}
    </motion.svg>
  );
};

const ControlGlyph = registerComponent("ControlGlyph", ControlGlyphBase);

export { ControlGlyph };
