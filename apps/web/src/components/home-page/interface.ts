import type { CSSProperties } from "react";

type THomeLoupeStyle = CSSProperties & Record<`--${string}`, string>;

interface IHomePage {
  onIdle?: () => Promise<object>;
}

export { type IHomePage, type THomeLoupeStyle };
