// Re-installs the @usedevhooks packages from ../artifacts/*.tgz.
// Run this after replacing a tarball, and in CI before `npm run build`.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const artifacts = resolve(root, "../artifacts");
const needed = ["hooks", "hooks-pro", "icons", "soixa", "ui", "ui-pro"].map((n) => `usedevhooks-${n}-1.0.0.tgz`);

const have = existsSync(artifacts) ? readdirSync(artifacts) : [];
const missing = needed.filter((f) => !have.includes(f));
if (missing.length) {
  console.error(`Missing tarballs in ${artifacts}:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

// Drop the cached copies so a changed tarball is really picked up.
rmSync(resolve(root, "node_modules/@usedevhooks"), { recursive: true, force: true });
// No lockfile: file: tarballs change, and a stale integrity hash would fail the install.
execSync("npm install --no-package-lock --no-audit --no-fund", { cwd: root, stdio: "inherit" });
console.log("Packages refreshed from", artifacts);
