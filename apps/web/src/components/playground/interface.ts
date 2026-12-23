import type { MotionValue } from "motion/react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";

interface IRadio {
  label: string;
  svg: string;
  on: string;
}

interface ILevel {
  label: string;
  svg: string;
  color: string;
  start: number;
}

interface ILevelDrag {
  y: number;
  value: number;
  height: number;
}

interface ILevelControl {
  value: number;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onRelease: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

interface IRoundButton {
  label: string;
  svg: string;
  disabled?: boolean;
  onClick: () => void;
}

interface IPhotoArrow {
  label: string;
  svg: string;
  by: number;
  side: string;
}

interface IPhotoReach {
  x: number;
  y: number;
}

interface IViewLayout {
  id: string;
  title: string;
  svg: string;
}

interface IViewSort extends IViewLayout {
  orders: [first: string, reversed: string];
}

interface IViewOptions {
  layout: string;
  sort: string;
  reversed: boolean;
  favorites: boolean;
}

interface ITool {
  label: string;
  svg: string;
}

interface IToolsMorph {
  open: boolean;
  scale: MotionValue<number>;
  spacing: number;
  toggle: () => void;
}

interface IPlaygroundTab {
  value: string;
  label: string;
  icon: string;
  selected: string;
  size: string;
}

interface IColumn {
  className?: string;
  children: ReactNode;
}

export {
  type IColumn,
  type ILevel,
  type ILevelControl,
  type ILevelDrag,
  type IPhotoArrow,
  type IPhotoReach,
  type IPlaygroundTab,
  type IRadio,
  type IRoundButton,
  type ITool,
  type IToolsMorph,
  type IViewLayout,
  type IViewOptions,
  type IViewSort,
};
