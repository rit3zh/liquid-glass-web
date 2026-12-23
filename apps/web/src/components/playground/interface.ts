import type { ReactNode } from "react";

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
  type ILevelDrag,
  type IPhotoArrow,
  type IPhotoReach,
  type IPlaygroundTab,
  type IRoundButton,
  type ITool,
  type IViewLayout,
  type IViewOptions,
  type IViewSort,
};
