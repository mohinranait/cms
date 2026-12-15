import type { ReactNode } from "react";
import type { Settings, WidgetNode } from "../../types";
import type { RenderCtx } from "../doc";

export type WidgetProps = {
  node: WidgetNode;
  /** Desktop values of every field (responsive values are applied by CSS) */
  s: Settings;
  ctx: RenderCtx;
};

export type WidgetRenderer = (props: WidgetProps) => ReactNode | Promise<ReactNode>;
