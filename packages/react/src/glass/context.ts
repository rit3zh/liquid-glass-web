import { createContext } from "react";
import type { Context, RefObject } from "react";
import type { Backdrop } from "@liquid-glass/core";
import type { GlassContainerLayer } from "@liquid-glass/core/container";

const BackdropContext: Context<RefObject<Backdrop | null> | null> =
  createContext<RefObject<Backdrop | null> | null>(null);

const GlassContainerContext: Context<GlassContainerLayer | null> =
  createContext<GlassContainerLayer | null>(null);

export { BackdropContext, GlassContainerContext };
