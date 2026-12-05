import type { Tier } from "../types";

export function TierBadge({ tier }: { tier: Tier }) {
  return tier === "pro" ? <span className="badge-pro">Pro</span> : <span className="badge-free">Free</span>;
}
