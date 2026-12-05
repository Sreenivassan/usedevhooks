# Hookify docs site

Documentation for the `@usedevhooks` React hooks. Every hook has its own page with a **live demo that runs the real package**, a full API table, examples, edge cases and related hooks.

Stack: React 19, Vite, Tailwind v4, TypeScript, React Router.

## Run it

The site imports the packages from tarballs, the same way a licensed customer installs them. Put these six files in `../artifacts/` (next to this folder):

```
usedevhooks-hooks-1.0.0.tgz       usedevhooks-hooks-pro-1.0.0.tgz
usedevhooks-soixa-1.0.0.tgz       usedevhooks-icons-1.0.0.tgz
usedevhooks-ui-1.0.0.tgz          usedevhooks-ui-pro-1.0.0.tgz
```

```bash
cd tarball-app
npm run refresh     # checks the tarballs, reinstalls @usedevhooks/*
npm run dev         # http://localhost:5173/usedevhooks/
npm run build       # type-check + production build into dist/
npm run preview
```

Run `npm run refresh` again whenever you rebuild a tarball. `package-lock.json` is git-ignored on purpose because the integrity hash of a `file:` tarball changes on every rebuild.

## Add a hook page

Content for each hook is one object, in one file. To add a hook:

1. Open the file for its package in `src/content/` (`free.tsx`, `soixa.tsx`, `pro-a.tsx`, `pro-b.tsx`) and add a `HookDoc` object to its array. Copy an existing one; the type is in `src/types.ts`. It holds the summary, "when to use" bullets, minimal example, type signature, API tables (copy names, types and defaults from the package's `.d.ts`), 2 to 3 examples, gotchas and related slugs.
2. Write its live demo as a small component above that array and set `Demo` to it. `src/demos/kit.tsx` has the shared helpers (`Demo`, `Stat`, `Stats`, `Log`, `useLog`, `fmtRs`, `simulateOnline`).
3. If it is a new file, import its array in `src/content/index.ts`. The sidebar, search, prev/next links and "On this page" outline all build themselves from that list.

Demos call a static JSON API under `public/demo-api/`, so nothing needs a network. Money in demos uses `fmtRs` (Rs, Indian grouping: Rs 12,50,000).

## Pages

| Route | Source | What it shows |
| --- | --- | --- |
| `/overview` | `src/pages/Overview.tsx` | Counts and charts taken from the page registry |
| `/hooks`, `/components` | `src/pages/Catalog.tsx` | Card grid, package and category chips, search. Filters and the open drawer live in the URL (`?pkg=&cat=&q=&open=`) |
| `/hooks/:slug`, `/components/:slug` | `src/pages/HookPage.tsx` | Full page for one entry |
| `/modules/tables`, `forms`, `calendar`, `kanban` | `src/pages/modules/*` | Sample modules built from the real components and hooks |

Press Ctrl or Cmd + K (or `/`) for the command palette. The sidebar, palette and site map all read `src/nav.ts`.

## Add a component page

1. Add a `HookDoc` object to `src/content/ui-a.tsx`, `ui-b.tsx` or `ui-pro.tsx` with `kind: "component"`, a `category`, and `tier: "pro"` for Pro exports.
2. List its slug in `src/content/components.ts` if it is a new group member. Counts, catalog, palette and the drawer pick it up on their own.
3. Set `stage: "light"` when the package component only ships light colours. The demo then sits on a light surface in the dark theme.
4. Run `npm run build` (it type-checks first).

## Theming package components

Charts, CalendarPro and Kanban expose CSS variables (`--hkc-*`, `--hkcp-*`, `--hkk-*`). `src/styles.css` maps them to the site tokens, so they follow the theme. The form components in `@usedevhooks/ui` have hard-coded light colours, so they use `stage: "light"` / `.force-light` instead.

## Deploy to GitHub Pages

`.github/workflows/pages.yml` (in the repository root) downloads the tarballs from a **private** releases repository using the `PRO_PACKAGES_TOKEN` secret, runs `npm run refresh && npm run build` in this folder and deploys `dist/`.

- `base` in `vite.config.ts` defaults to `/usedevhooks/`. It must equal the repository name. Override with `VITE_BASE=/other-name/ npm run build`.
- The build copies `index.html` to `404.html` so deep links work on Pages. Direct visits to a deep link get an HTTP 404 status with the app inside, which shows up as one console line in browser dev tools. Client-side navigation is unaffected. If you want it gone, switch `BrowserRouter` to `HashRouter` in `src/main.tsx`.
- Never commit `*.tgz`. This folder's `.gitignore` excludes them, and so should the repository's.

## Security rules this project follows

- No `.tgz` in `public/` or in `dist/`, and `build.sourcemap` stays `false`.
- Pro source is never displayed. The site shows only public API signatures taken from the type definitions. Note that live demos necessarily ship the (minified) Pro code inside the public JavaScript bundle. Anyone can read it from the deployed site. If that is not acceptable, replace the Pro demos with recorded screenshots, or host the site privately.
- Replace `contactEmail` in `src/content/site.ts` before publishing. It is a placeholder.
- Flip `onNpm` in the same file as each free package is published, to remove the "pending" notices.
