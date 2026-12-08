import type { ReactNode } from "react";
import type { HookDoc } from "../types";

/** Puts a demo on a light surface when its package component has no dark colours. Nothing changes in the light theme. */
export function Stage({ doc, children }: { doc: Pick<HookDoc, "stage">; children: ReactNode }) {
  if (doc.stage !== "light") return <>{children}</>;
  return (
    <div>
      <p className="stage-note">This component ships light colours only, so the demo stays on a light surface in the dark theme.</p>
      <div className="force-light" style={{ borderRadius: "var(--r3)" }}>{children}</div>
    </div>
  );
}
