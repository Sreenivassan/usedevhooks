import { useEffect, useState } from "react";
import { Hero, Install, QuickStart } from "./sections/Intro";
import { Features } from "./sections/Features";
import { Api } from "./sections/Reference";
import { Accessibility, Faq, Footer, Playground, Styling } from "./sections/More";

const NAV: { id: string; label: string; sub?: boolean; group?: string }[] = [
  { id: "top", label: "Overview" },
  { id: "install", label: "Install" },
  { id: "quickstart", label: "Quick start" },
  { id: "features", label: "Features", group: "Guides" },
  { id: "dnd", label: "Drag and keyboard", sub: true },
  { id: "add", label: "Adding cards", sub: true },
  { id: "edit", label: "Editing and star", sub: true },
  { id: "tags", label: "Tags", sub: true },
  { id: "filters", label: "Filters", sub: true },
  { id: "reminders", label: "Reminders", sub: true },
  { id: "wip", label: "WIP limits", sub: true },
  { id: "recipe", label: "State recipe", sub: true },
  { id: "api", label: "API reference", group: "Reference" },
  { id: "styling", label: "Styling" },
  { id: "accessibility", label: "Accessibility" },
  { id: "playground", label: "Playground", group: "Try it" },
  { id: "faq", label: "FAQ" },
];

function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((i) => document.getElementById(i)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { rootMargin: "-80px 0px -65% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const IDS = NAV.map((n) => n.id);

export function App() {
  const active = useActive(IDS);
  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="topnav">
        <div className="topnav-in">
          <a className="logo" href="#top" aria-label="KanbanBoard docs, top"><i aria-hidden="true">K</i></a>
          <nav aria-label="Sections">
            {NAV.filter((n) => !n.sub).map((n) => <a key={n.id} href={`#${n.id}`} aria-current={active === n.id || (n.id === "features" && NAV.find((x) => x.id === active)?.sub) ? "true" : undefined}>{n.label}</a>)}
          </nav>
        </div>
      </header>
      <div className="shell">
        <aside className="side">
          <a className="logo" href="#top"><i aria-hidden="true">K</i>KanbanBoard</a>
          <nav aria-label="Sections">
            {NAV.map((n) => (
              <span key={n.id} style={{ display: "contents" }}>
                {n.group && <div className="grp">{n.group}</div>}
                <a href={`#${n.id}`} className={n.sub ? "sub" : undefined} aria-current={active === n.id ? "true" : undefined}>{n.label}</a>
              </span>
            ))}
          </nav>
        </aside>
        <main id="content" tabIndex={-1}>
          <div className="wrap">
            <Hero /><Install /><QuickStart /><Features /><Api /><Styling /><Accessibility /><Playground /><Faq /><Footer />
          </div>
        </main>
      </div>
    </>
  );
}
