import type { HookDoc, Tier } from "../types";
import { UI_A } from "./ui-a";
import { UI_B } from "./ui-b";
import { UI_PRO } from "./ui-pro";

/** Component pages, in sidebar order. To add one: write a HookDoc (kind "component") in ui-a/ui-b/ui-pro and it shows up everywhere. */
export const COMPONENTS: HookDoc[] = [...UI_A, ...UI_B, ...UI_PRO];

export interface CGroup { id: string; title: string; tier: Tier; pkg: string; items: HookDoc[] }
export const COMPONENT_GROUPS: CGroup[] = [
  { id: "ui", title: "Free components", tier: "free", pkg: "@usedevhooks/ui", items: COMPONENTS.filter((c) => c.pkg === "@usedevhooks/ui") },
  { id: "ui-pro", title: "Pro components", tier: "pro", pkg: "@usedevhooks/ui-pro", items: COMPONENTS.filter((c) => c.pkg === "@usedevhooks/ui-pro") },
];
