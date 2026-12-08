import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useEventListener } from "@usedevhooks/hooks";
import { COMPONENT_GROUPS, ENTRIES, GROUPS, registryStats } from "./content";
import { Palette } from "./components/Palette";
import { PAGES } from "./nav";
import Overview from "./pages/Overview";
import Catalog from "./pages/Catalog";
import Tables from "./pages/modules/Tables";
import Forms from "./pages/modules/Forms";
import CalendarModule from "./pages/modules/CalendarModule";
import Kanban from "./pages/modules/Kanban";
import Home, { HOME_SECTIONS } from "./pages/Home";
import GettingStarted, { GS_SECTIONS } from "./pages/GettingStarted";
import GetAccess, { ACCESS_SECTIONS } from "./pages/GetAccess";
import HookPage, { HOOK_SECTIONS } from "./pages/HookPage";
import NotFound from "./pages/NotFound";



type Theme = "dark" | "light";
type PageGroup = "Showcase" | "Modules" | "Docs";
const THEME_KEY = "hookify-theme";
const readTheme = (): Theme => {
  try { return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark"; } catch { return "dark"; }
};

const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICON = {
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
  sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4M12 16a4 4 0 100-8 4 4 0 000 8z",
  moon: "M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z",
};

/* ---------------------------------------------------------------- search */
const isMac = typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

/** The topbar field is a button that opens the command palette. */
function SearchTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="search">
      <button type="button" className="search-trigger" onClick={onOpen} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
        <Svg d={ICON.search} size={16} />
        <span className="grow">Search pages, hooks and components</span>
        <span className="kbd" aria-hidden="true">{isMac ? "⌘K" : "Ctrl K"}</span>
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- sidebar */
function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const groups: Array<PageGroup> = ["Showcase", "Modules", "Docs"];
  return (
    <>
      <aside className="sidebar" id="site-nav" data-open={open} aria-label="Documentation">
        <nav aria-label="Pages">
          <div className="brand-side"><span>Hookify</span><span className="count">{registryStats().packages.length} packages</span></div>
          {groups.map((g) => (
            <div key={g} role="group" aria-label={g}>
              <div className="nav-h">{g}</div>
              {PAGES.filter((p) => p.group === g).map((p) => (
                <NavLink key={p.to} to={p.to} end={p.to === "/" || p.to === "/hooks" || p.to === "/components"} className="nav-link" onClick={onNavigate}>{p.label}</NavLink>
              ))}
            </div>
          ))}
          <div className="nav-h" style={{ marginTop: 24 }}>Reference</div>
          {GROUPS.map((g) => (
            <div key={g.id} role="group" aria-label={g.title}>
              <div className="nav-h"><span>{g.title}</span><span className="count num">{g.hooks.length}</span></div>
              <div className="nav-pkg">{g.pkg}</div>
              {g.hooks.map((h) => (
                <NavLink key={h.slug} to={`/hooks/${h.slug}`} className="nav-link" onClick={onNavigate}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{h.name}</span>
                  {h.tier === "pro" && <span className="badge-pro" style={{ height: 18, padding: "0 6px" }}>Pro</span>}
                </NavLink>
              ))}
            </div>
          ))}
          {COMPONENT_GROUPS.map((g) => (
            <div key={g.id} role="group" aria-label={g.title}>
              <div className="nav-h"><span>{g.title}</span><span className="count num">{g.items.length}</span></div>
              <div className="nav-pkg">{g.pkg}</div>
              {g.items.map((h) => (
                <NavLink key={h.slug} to={`/components/${h.slug}`} className="nav-link" onClick={onNavigate}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{h.name}</span>
                  {h.tier === "pro" && <span className="badge-pro" style={{ height: 18, padding: "0 6px" }}>Pro</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      {open && <div className="scrim" onClick={onNavigate} aria-hidden="true" />}
    </>
  );
}

/* --------------------------------------------------------------- outline */
function Outline({ sections }: { sections: ReadonlyArray<{ id: string; label: string }> }) {
  const [current, setCurrent] = useState(sections[0]?.id);
  const { pathname } = useLocation();
  useEffect(() => {
    setCurrent(sections[0]?.id);
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setCurrent(visible[visible.length - 1].target.id);
    }, { rootMargin: "-72px 0px -65% 0px", threshold: 0 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, sections]);
  return (
    <nav className="outline" aria-label="On this page">
      <div className="nav-h" style={{ margin: "0 0 8px" }}>On this page</div>
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined}
          onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); setCurrent(s.id); history.replaceState(null, "", `#${s.id}`); }}>
          {s.label}
        </a>
      ))}
    </nav>
  );
}

function sectionsFor(pathname: string) {
  if (pathname === "/" ) return HOME_SECTIONS;
  if (pathname.startsWith("/getting-started")) return GS_SECTIONS;
  if (pathname.startsWith("/get-access")) return ACCESS_SECTIONS;
  if (pathname.startsWith("/hooks/") || pathname.startsWith("/components/")) return HOOK_SECTIONS;
  return [];
}

/* ------------------------------------------------------------------- app */
export default function App() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstLoad = useRef(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage may be blocked */ }
  }, [theme]);

  useEventListener("keydown", (e) => {
    if (e.key === "Escape") setNavOpen(false);
    const t = e.target as HTMLElement | null;
    const typing = /^(input|textarea|select)$/i.test(t?.tagName ?? "") || Boolean(t?.isContentEditable);
    if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
      e.preventDefault();
      setPaletteOpen(true);
    }
  });

  // New page: scroll to top (or to its hash), close the drawer, move focus to the page heading.
  useEffect(() => {
    setNavOpen(false);
    const hash = window.location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    const h1 = document.getElementById("page-title");
    if (!firstLoad.current) h1?.focus({ preventScroll: true });
    firstLoad.current = false;
    const entry = ENTRIES.find((h) => pathname === `/${h.kind === "component" ? "components" : "hooks"}/${h.slug}`);
    const page = PAGES.find((p) => p.to === pathname && p.to !== "/");
    const name = entry?.name ?? page?.label;
    document.title = name ? `${name}: Hookify docs` : "Hookify docs";
  }, [pathname]);

  const sections = sectionsFor(pathname);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); mainRef.current?.scrollIntoView(); }}>Skip to content</a>
      <header className="topbar">
        <button type="button" className="icon-btn lg-hide" aria-label={navOpen ? "Close navigation" : "Open navigation"} aria-expanded={navOpen} aria-controls="site-nav" onClick={() => setNavOpen((o) => !o)}>
          <span className="plate"><Svg d={navOpen ? ICON.close : ICON.menu} /></span>
        </button>
        <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true">H</span><span>Hookify</span></Link>
        <SearchTrigger onOpen={() => setPaletteOpen(true)} />
        <button type="button" className="icon-btn" style={{ marginLeft: "auto" }} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>
          <span className="plate"><Svg d={theme === "dark" ? ICON.sun : ICON.moon} /></span>
        </button>
      </header>
      <div className="layout">
        <Sidebar open={navOpen} onNavigate={() => setNavOpen(false)} />
        <main id="main" ref={mainRef} tabIndex={-1} className="main" style={{ outline: "none" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/getting-started" element={<GettingStarted />} />
            <Route path="/get-access" element={<GetAccess />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/hooks" element={<Catalog kind="hook" />} />
            <Route path="/components" element={<Catalog kind="component" />} />
            <Route path="/hooks/:slug" element={<HookPage />} />
            <Route path="/components/:slug" element={<HookPage kind="component" />} />
            <Route path="/modules/tables" element={<Tables />} />
            <Route path="/modules/forms" element={<Forms />} />
            <Route path="/modules/calendar" element={<CalendarModule />} />
            <Route path="/modules/kanban" element={<Kanban />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <div className="outline-col">{sections.length > 0 && <Outline sections={sections} />}</div>
      </div>
      <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
