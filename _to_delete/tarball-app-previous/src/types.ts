import type { ComponentType } from "react";

export type Tier = "free" | "pro";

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

/** One entry = one page. Add a hook by adding one object to a file in src/content/. */
export interface HookDoc {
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
