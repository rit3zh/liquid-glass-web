import type { MotionStyle, Variants } from "motion/react";

interface IControlLayers {
  width: number;
  height: number;
  drawn: Array<string>;
  eraser?: string;
}

interface IControlGlyphPart {
  d: string;
  style?: MotionStyle;
  variants?: Variants;
}

interface IControlTrace {
  d: string;
  width: number;
}

interface IControlSymbol {
  width: number;
  height: number;
  parts: Array<IControlGlyphPart>;
  eraser?: string;
  slash?: string;
  over?: Array<IControlGlyphPart>;
  trace?: IControlTrace;
}

interface IControlGlyph {
  symbol: IControlSymbol;
  on: boolean;
}

interface IControlChoice {
  title: string;
  label?: string;
}

interface IControl {
  id: string;
  title: string;
  symbol: IControlSymbol;
  size: number;
  color: string;
  wide?: boolean;
  dims?: boolean;
  off?: string;
  choices?: Array<IControlChoice>;
}

interface IControlTile {
  control: IControl;
  on: boolean;
  onToggle: () => void;
}

interface IControlMenu extends IControlTile {
  choices: Array<IControlChoice>;
}

interface IControlFace {
  control: IControl;
  on: boolean;
  status: string;
  value: number;
  onToggle?: () => void;
}

export {
  type IControl,
  type IControlChoice,
  type IControlFace,
  type IControlGlyph,
  type IControlGlyphPart,
  type IControlLayers,
  type IControlMenu,
  type IControlSymbol,
  type IControlTile,
  type IControlTrace,
};
