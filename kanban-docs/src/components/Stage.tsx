import type { ReactNode } from "react";
import { LazyMount } from "./LazyMount";

/** A framed live demo. Mounts lazily. */
export function Stage({ title, note, children, minHeight }: { title?: string; note?: ReactNode; children: ReactNode; minHeight?: number }) {
  return (
    <div className="stage">
      <div className="stage-h"><span className="live">Live</span>{title && <span>{title}</span>}{note}</div>
      <LazyMount minHeight={minHeight}>{children}</LazyMount>
    </div>
  );
}
