import { useEffect, useRef, useState, type ReactNode } from "react";

/** Renders its children once it is near the viewport, so demos below the fold cost nothing at load. */
export function LazyMount({ children, minHeight = 260 }: { children: ReactNode; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (on || !ref.current) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: "400px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [on]);
  if (on) return <>{children}</>;
  return <div ref={ref} className="ph" style={{ minHeight }} role="status">Loading the live demo…</div>;
}
