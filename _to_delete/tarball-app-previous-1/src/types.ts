import type { ComponentType } from "react";

export type Tier = "free" | "pro";
export type Kind = "hook" | "component";

export interface ApiRow {
  name: string;
  type: string;
  default?: string;
  desc: string;
  required?: boolean;
}
export interface ApiTable {
  /** e.g. "Options", "Parameters", "Returns" */
  title: string;
  rows: ApiRow[];
  note?: string;
}
export interface Example {
  title: string;
  desc: string;
  code: string;
}

/** One entry = one page. Add a hook or component by adding one object to a file in src/content/. */
export interface HookDoc {
  /** Defaults to "hook". Components live under /components/:slug. */
  kind?: Kind;
  /** Catalog filter chip, e.g. "Forms" or "Charts". Set in content/index.ts when omitted. */
  category?: string;
  /** "light" when the package component only ships light colours: the demo then sits on a light stage in the dark theme. */
  stage?: "light";
  /** Extra import lines for the Install section (e.g. the stylesheet import for components). */
  importNote?: string;
  slug: string;
  name: string;
  pkg: string;
  tier: Tier;
  summary: string;
  keywords: string[];
  /** "When to use it" bullets */
  when: string[];
  minimal: string;
  /** Public signature copied from the package's .d.ts */
  signature: string;
  Demo: ComponentType;
  demoTitle: string;
  api: ApiTable[];
  examples: Example[];
  gotchas: string[];
  related: string[];
}
