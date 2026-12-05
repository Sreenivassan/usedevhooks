/** Site-wide strings. Contact details are placeholders: replace before publishing. */
export const SITE = {
  name: "Hookify",
  scope: "@usedevhooks",
  contactEmail: "licensing@example.com",
  contactNote: "Placeholder address. Replace it with your real sales contact before publishing.",
  /** Flip each to true once that package is published to the public npm registry. */
  onNpm: { hooks: false, soixa: true, ui: false } as Record<"hooks" | "soixa" | "ui", boolean>,
  /** Tarball names a licensed customer receives. No download links on purpose. */
  proTarballs: [
    "usedevhooks-hooks-pro-1.0.0.tgz",
    "usedevhooks-ui-pro-1.0.0.tgz",
  ],
};
