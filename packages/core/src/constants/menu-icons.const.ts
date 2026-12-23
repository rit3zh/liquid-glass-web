import type { TMenuIconBuilder, TMenuIconName } from "../menu/interface";
import { circle, roundRect } from "../menu/utils/path.util";

const MENU_ICON_BUILDERS: Record<TMenuIconName, TMenuIconBuilder> = {
  check: (p: Path2D) => {
    p.moveTo(4.5, 12.8);
    p.lineTo(9.8, 18.5);
    p.lineTo(19.5, 5.5);
  },
  grid: (p: Path2D) => {
    for (const x of [3.5, 13.5]) {
      for (const y of [3.5, 13.5]) {
        roundRect(p, x, y, 7, 7, 1.8);
      }
    }
  },
  list: (p: Path2D) => {
    for (const y of [6, 12, 18]) {
      p.moveTo(8.5, y);
      p.lineTo(21, y);
      circle(p, 3.9, y, 0.35);
    }
  },
  plus: (p: Path2D) => {
    p.moveTo(12, 4);
    p.lineTo(12, 20);
    p.moveTo(4, 12);
    p.lineTo(20, 12);
  },
  filter: (p: Path2D) => {
    p.moveTo(3.5, 7);
    p.lineTo(20.5, 7);
    p.moveTo(6.5, 12);
    p.lineTo(17.5, 12);
    p.moveTo(9.5, 17);
    p.lineTo(14.5, 17);
  },
  ellipsis: (p: Path2D) => {
    for (const x of [5, 12, 19]) {
      circle(p, x, 12, 0.9);
    }
  },
  trash: (p: Path2D) => {
    p.moveTo(4, 6.5);
    p.lineTo(20, 6.5);
    p.moveTo(9, 6.5);
    p.lineTo(9, 4);
    p.lineTo(15, 4);
    p.lineTo(15, 6.5);
    p.moveTo(6, 6.5);
    p.lineTo(7, 20);
    p.lineTo(17, 20);
    p.lineTo(18, 6.5);
    p.moveTo(10, 10);
    p.lineTo(10.3, 16.5);
    p.moveTo(14, 10);
    p.lineTo(13.7, 16.5);
  },
  share: (p: Path2D) => {
    p.moveTo(12, 15);
    p.lineTo(12, 3.5);
    p.moveTo(8, 7);
    p.lineTo(12, 3.5);
    p.lineTo(16, 7);
    p.moveTo(8, 10.5);
    p.lineTo(5.5, 10.5);
    p.lineTo(5.5, 20.5);
    p.lineTo(18.5, 20.5);
    p.lineTo(18.5, 10.5);
    p.lineTo(16, 10.5);
  },
  pencil: (p: Path2D) => {
    p.moveTo(4, 20);
    p.lineTo(5, 15.5);
    p.lineTo(16, 4.5);
    p.lineTo(19.5, 8);
    p.lineTo(8.5, 19);
    p.closePath();
    p.moveTo(14, 6.5);
    p.lineTo(17.5, 10);
  },
  copy: (p: Path2D) => {
    roundRect(p, 8.5, 8.5, 11.5, 11.5, 2.5);
    p.moveTo(15.5, 5.5);
    p.lineTo(15.5, 5);
    p.quadraticCurveTo(15.5, 4, 13.5, 4);
    p.lineTo(6, 4);
    p.quadraticCurveTo(4, 4, 4, 6);
    p.lineTo(4, 13.5);
    p.quadraticCurveTo(4, 15.5, 5.5, 15.5);
  },
  heart: (p: Path2D) => {
    p.moveTo(12, 20);
    p.bezierCurveTo(5, 15, 3, 11.5, 3, 8.6);
    p.bezierCurveTo(3, 6, 5, 4.2, 7.4, 4.2);
    p.bezierCurveTo(9.3, 4.2, 11, 5.3, 12, 7);
    p.bezierCurveTo(13, 5.3, 14.7, 4.2, 16.6, 4.2);
    p.bezierCurveTo(19, 4.2, 21, 6, 21, 8.6);
    p.bezierCurveTo(21, 11.5, 19, 15, 12, 20);
    p.closePath();
  },
  folder: (p: Path2D) => {
    p.moveTo(3.5, 18);
    p.lineTo(3.5, 6.5);
    p.quadraticCurveTo(3.5, 5, 5, 5);
    p.lineTo(9.5, 5);
    p.lineTo(11.5, 7.5);
    p.lineTo(19, 7.5);
    p.quadraticCurveTo(20.5, 7.5, 20.5, 9);
    p.lineTo(20.5, 18);
    p.quadraticCurveTo(20.5, 19.5, 19, 19.5);
    p.lineTo(5, 19.5);
    p.quadraticCurveTo(3.5, 19.5, 3.5, 18);
    p.closePath();
  },
  sort: (p: Path2D) => {
    p.moveTo(8, 19.5);
    p.lineTo(8, 4.5);
    p.moveTo(4, 8.5);
    p.lineTo(8, 4.5);
    p.lineTo(12, 8.5);
    p.moveTo(16, 4.5);
    p.lineTo(16, 19.5);
    p.moveTo(12, 15.5);
    p.lineTo(16, 19.5);
    p.lineTo(20, 15.5);
  },
  clock: (p: Path2D) => {
    circle(p, 12, 12, 8.5);
    p.moveTo(12, 7);
    p.lineTo(12, 12);
    p.lineTo(15.5, 14);
  },
};

export { MENU_ICON_BUILDERS };
