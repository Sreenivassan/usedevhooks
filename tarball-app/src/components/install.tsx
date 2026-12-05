import { Link } from "react-router-dom";
import type { HookDoc } from "../types";
import { SITE } from "../content/site";

/** Packages that must sit next to a tarball install. */
const COMPANIONS: Record<string, string[]> = {
  hooks: ["soixa"], ui: ["icons"], "ui-pro": ["hooks-pro", "ui", "icons"],
};
const tgz = (short: string) => `usedevhooks-${short}-1.0.0.tgz`;

/** The install snippet for a page: npm for free packages that are published, tarballs for the rest. */
export function installFor(doc: Pick<HookDoc, "pkg" | "tier">) {
  const short = doc.pkg.replace("@usedevhooks/", "");
  const fromTarball = () => {
    const all = [short, ...(COMPANIONS[short] ?? [])];
    const lines = all.map((s) => `    "@usedevhooks/${s}": "file:./artifacts/${tgz(s)}"`).join(",\n");
    return { lang: "json" as const, code: `{\n  "dependencies": {\n${lines}\n  }\n}` };
  };
  if (doc.tier === "pro") {
    return {
      ...fromTarball(),
      note: <>This package is private. A licensed customer receives the tarball and installs it from a local path, as above. See <Link to="/getting-started">Getting started</Link> and <Link to="/get-access">Get access</Link>.</>,
    };
  }
  const key = (short === "soixa" ? "soixa" : short === "ui" ? "ui" : "hooks") as "hooks" | "soixa" | "ui";
  return SITE.onNpm[key]
    ? { lang: "bash" as const, code: `npm install ${doc.pkg}`, note: null }
    : {
        ...fromTarball(),
        note: <>The public npm release of <code>{doc.pkg}</code> is pending, so install it from its tarball for now (see <Link to="/getting-started">Getting started</Link>). Once it is on npm, <code>npm install {doc.pkg}</code> is enough.</>,
      };
}
