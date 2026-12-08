import type { HookDoc, Tier } from "../types";
import { FREE_HOOKS } from "./free";
import { SOIXA_HOOKS } from "./soixa";
import { PRO_A } from "./pro-a";
import { PRO_B } from "./pro-b";
import { COMPONENTS, COMPONENT_GROUPS } from "./components";

export { COMPONENTS, COMPONENT_GROUPS };

/** Catalog category per hook. A hook without an entry here falls under "Other". */
const HOOK_CATEGORY: Record<string, string> = {
  useApi: "Data and HTTP", soixa: "Data and HTTP", useSoixa: "Data and HTTP", useOfflineQueue: "Data and HTTP",
  useBrowserId: "Browser", useClip: "Browser", useEventListener: "Browser", useMediaQuery: "Browser", useNetworkStatus: "Browser", useHotkeys: "Browser",
  useStorage: "State", useDebounce: "State", useUUID: "State",
  useResizeObserver: "DOM", useIntersectionObserver: "DOM", useClickOutside: "DOM",
  useValidation: "Forms", useCalendar: "Scheduling", useEventReminders: "Scheduling",
  useCamera: "Media", useAudioPlayer: "Media",
};

/**
 * Hook pages, in sidebar and prev/next order.
 * To add a hook: write one HookDoc object in one of the content files and list it here.
 */
export const HOOKS: HookDoc[] = [...FREE_HOOKS, ...SOIXA_HOOKS, ...PRO_A, ...PRO_B].map((h) => ({ ...h, kind: "hook" as const, category: h.category ?? HOOK_CATEGORY[h.slug] ?? "Other" }));

/** Every documented export: hooks first, then components. */
export const ENTRIES: HookDoc[] = [...HOOKS, ...COMPONENTS];
export const hrefOf = (d: HookDoc) => (d.kind === "component" ? `/components/${d.slug}` : `/hooks/${d.slug}`);

export interface Group { id: string; title: string; tier: Tier; pkg: string; hooks: HookDoc[] }
export const GROUPS: Group[] = [
  { id: "hooks", title: "Free hooks", tier: "free", pkg: "@usedevhooks/hooks", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/hooks") },
  { id: "soixa", title: "Free HTTP client", tier: "free", pkg: "@usedevhooks/soixa", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/soixa") },
  { id: "pro", title: "Pro hooks", tier: "pro", pkg: "@usedevhooks/hooks-pro", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/hooks-pro") },
];

export const bySlug = (slug: string | undefined) => HOOKS.find((h) => h.slug === slug);
export const componentBySlug = (slug: string | undefined) => COMPONENTS.find((c) => c.slug === slug);
/** Find a related entry by name, hooks first. */
export const findEntry = (slug: string) => HOOKS.find((h) => h.slug === slug) ?? COMPONENTS.find((c) => c.slug === slug);

export const neighbours = (slug: string, list: HookDoc[] = HOOKS) => {
  const i = list.findIndex((h) => h.slug === slug);
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 && i < list.length - 1 ? list[i + 1] : undefined };
};

function score(h: HookDoc, t: string) {
  const name = h.name.toLowerCase();
  let s = 0;
  if (name === t) s += 100;
  else if (name.startsWith(t)) s += 60;
  else if (name.includes(t)) s += 40;
  if (h.keywords.some((k) => k.toLowerCase() === t)) s += 30;
  else if (h.keywords.some((k) => k.toLowerCase().includes(t))) s += 15;
  if (h.summary.toLowerCase().includes(t)) s += 8;
  if ((h.category ?? "").toLowerCase().includes(t)) s += 5;
  return s;
}

/** Name hits score highest, then keywords, then summary. Searches hooks and components. */
export function searchEntries(q: string, limit = 8): HookDoc[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return ENTRIES.map((h) => ({ h, s: score(h, t) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.h).slice(0, limit);
}
export const searchHooks = searchEntries;

/** Counts for the Overview page. Every number is derived from the registry, none is typed in. */
export function registryStats() {
  const pkgs = new Map<string, { pkg: string; tier: Tier; hooks: number; components: number }>();
  for (const e of ENTRIES) {
    const row = pkgs.get(e.pkg) ?? { pkg: e.pkg, tier: e.tier, hooks: 0, components: 0 };
    if (e.kind === "component") row.components += 1; else row.hooks += 1;
    pkgs.set(e.pkg, row);
  }
  return {
    hooks: HOOKS.length, components: COMPONENTS.length, pro: ENTRIES.filter((e) => e.tier === "pro").length, free: ENTRIES.filter((e) => e.tier === "free").length,
    packages: [...pkgs.values()],
    examples: ENTRIES.reduce((n, e) => n + e.examples.length, 0),
    apiRows: ENTRIES.reduce((n, e) => n + e.api.reduce((m, t) => m + t.rows.length, 0), 0),
  };
}
