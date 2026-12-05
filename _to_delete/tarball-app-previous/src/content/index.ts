import type { HookDoc, Tier } from "../types";
import { FREE_HOOKS } from "./free";
import { SOIXA_HOOKS } from "./soixa";
import { PRO_A } from "./pro-a";
import { PRO_B } from "./pro-b";

/**
 * The page order, which is also the sidebar and prev/next order.
 * To add a hook: write one HookDoc object in one of the content files and make sure it is listed here.
 */
export const HOOKS: HookDoc[] = [...FREE_HOOKS, ...SOIXA_HOOKS, ...PRO_A, ...PRO_B];

export interface Group { id: string; title: string; tier: Tier; pkg: string; hooks: HookDoc[] }
export const GROUPS: Group[] = [
  { id: "hooks", title: "Free hooks", tier: "free", pkg: "@usedevhooks/hooks", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/hooks") },
  { id: "soixa", title: "Free HTTP client", tier: "free", pkg: "@usedevhooks/soixa", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/soixa") },
  { id: "pro", title: "Pro hooks", tier: "pro", pkg: "@usedevhooks/hooks-pro", hooks: HOOKS.filter((h) => h.pkg === "@usedevhooks/hooks-pro") },
];

export const bySlug = (slug: string | undefined) => HOOKS.find((h) => h.slug === slug);
export const neighbours = (slug: string) => {
  const i = HOOKS.findIndex((h) => h.slug === slug);
  return { prev: i > 0 ? HOOKS[i - 1] : undefined, next: i >= 0 && i < HOOKS.length - 1 ? HOOKS[i + 1] : undefined };
};

/** Name hits score highest, then keywords, then summary. */
export function searchHooks(q: string): HookDoc[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  const scored = HOOKS.map((h) => {
    const name = h.name.toLowerCase();
    let s = 0;
    if (name === t) s += 100;
    else if (name.startsWith(t)) s += 60;
    else if (name.includes(t)) s += 40;
    if (h.keywords.some((k) => k.toLowerCase() === t)) s += 30;
    else if (h.keywords.some((k) => k.toLowerCase().includes(t))) s += 15;
    if (h.summary.toLowerCase().includes(t)) s += 8;
    return { h, s };
  });
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.h).slice(0, 8);
}
