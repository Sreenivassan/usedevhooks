import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEventListener } from "@usedevhooks/hooks";
import { GROUPS, HOOKS, searchHooks } from "./content";
import { TierBadge } from "./components/Badges";
import Home, { HOME_SECTIONS } from "./pages/Home";
import GettingStarted, { GS_SECTIONS } from "./pages/GettingStarted";
import GetAccess, { ACCESS_SECTIONS } from "./pages/GetAccess";
import HookPage, { HOOK_SECTIONS } from "./pages/HookPage";
import NotFound from "./pages/NotFound";



type Theme = "dark" | "light";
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
function SearchBox({ onNavigate }: { onNavigate: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => searchHooks(q), [q]);

  useEventListener("keydown", (e) => {
    const typing = /^(input|textarea|select)$/i.test((e.target as HTMLElement)?.tagName ?? "") || (e.target as HTMLElement)?.isContentEditable;
    if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      inputRef.current?.focus();
    }
  });

  const go = (slug: string) => {
    navigate(`/hooks/${slug}`);
    setQ(""); setOpen(false); inputRef.current?.blur(); onNavigate();
  };
  const showList = open && q.trim().length > 0;

  return (
    <div className="search" role="search">
      <label className="search-box">
        <Svg d={ICON.search} size={16} />
        <span className="sr-only">Search hooks</span>
        <input
          ref={inputRef} value={q} type="search" placeholder="Search hooks"
          role="combobox" aria-expanded={showList} aria-controls="search-results" aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `sr-${results[active].slug}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active].slug); }
            else if (e.key === "Escape") { setOpen(false); (e.target as HTMLInputElement).blur(); }
          }}
        />
        <span className="kbd" aria-hidden="true">/</span>
      </label>
      {showList && (
        <div className="results" id="search-results" role="listbox" aria-label="Search results">
          {results.length === 0 && <div className="result-d" style={{ padding: 12 }}>No hook matches "{q}".</div>}
          {results.map((h, i) => (
            <Link
              key={h.slug} id={`sr-${h.slug}`} to={`/hooks/${h.slug}`} role="option" aria-selected={i === active} className="result"
              onMouseDown={(e) => { e.preventDefault(); go(h.slug); }} onClick={(e) => e.preventDefault()}
            >
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontFamily: "var(--mono)", fontWeight: 600 }}>{h.name}</span>
                <span className="result-d" style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.summary}</span>
              </span>
              <TierBadge tier={h.tier} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- sidebar */
function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <>
      <aside className="sidebar" id="site-nav" data-open={open} aria-label="Documentation">
        <nav aria-label="Pages">
          <div className="nav-h">Start</div>
          <NavLink to="/" end className="nav-link" onClick={onNavigate}>Home</NavLink>
          <NavLink to="/getting-started" className="nav-link" onClick={onNavigate}>Getting started</NavLink>
          <NavLink to="/get-access" className="nav-link" onClick={onNavigate}>Get access</NavLink>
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
  if (pathname.startsWith("/hooks/")) return HOOK_SECTIONS;
  return [];
}

/* ------------------------------------------------------------------- app */
export default function App() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstLoad = useRef(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage may be blocked */ }
  }, [theme]);

  useEventListener("keydown", (e) => { if (e.key === "Escape") setNavOpen(false); });

  // New page: scroll to top (or to its hash), close the drawer, move focus to the page heading.
  useEffect(() => {
    setNavOpen(false);
    const hash = window.location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    const h1 = document.getElementById("page-title");
    if (!firstLoad.current) h1?.focus({ preventScroll: true });
    firstLoad.current = false;
    const name = HOOKS.find((h) => pathname === `/hooks/${h.slug}`)?.name;
    document.title = name ? `${name}: Hookify docs` : pathname === "/getting-started" ? "Getting started: Hookify docs" : pathname === "/get-access" ? "Get access: Hookify docs" : "Hookify docs";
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
        <SearchBox onNavigate={() => setNavOpen(false)} />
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
            <Route path="/hooks/:slug" element={<HookPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <div className="outline-col">{sections.length > 0 && <Outline sections={sections} />}</div>
      </div>
    </>
  );
}
