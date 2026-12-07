# kanban-docs

A documentation and live-demo site for **one component**: `KanbanBoard` from `@usedevhooks/ui-pro`.
It teaches how to install the package from tarballs and use every feature of the board, with working demos,
copyable code, an API reference, theming, accessibility notes, a playground with an event log, and an FAQ.

Vite + React 19 + TypeScript + Tailwind v4. Light theme. Single page with a sticky nav.

## Setup

The six tarballs go in `../artifacts` (next to this folder). Copy them from your build output:

```
usedevhooks-ui-pro-1.0.0.tgz   usedevhooks-ui-1.0.0.tgz     usedevhooks-hooks-pro-1.0.0.tgz
usedevhooks-hooks-1.0.0.tgz    usedevhooks-icons-1.0.0.tgz  usedevhooks-soixa-1.0.0.tgz
```

`package.json` points at them with `file:../artifacts/<name>.tgz` and an `overrides` block, so npm never looks for
these packages on the public registry.

```bash
cd kanban-docs
npm run refresh      # install from the tarballs
npm run dev          # http://localhost:5176
npm run build        # type-check + production build into dist/
npm run preview      # serve dist/ on http://localhost:5176
```

**Always use `npm run refresh` instead of plain `npm install`.** A replaced tarball keeps its file name but has a new
checksum, and plain `npm install` then fails with `EINTEGRITY`. `refresh` removes `node_modules/@usedevhooks`
and reinstalls without a lockfile. It also stops with a clear message if a tarball is missing.

## What is on the page

Hero with a live board, Install, Quick start, eight feature walkthroughs (drag and keyboard, adding cards, editing and
star, tags, filters, reminders, WIP limits, the controlled-state recipe), API reference, Styling (theme switcher),
Accessibility (roles and keyboard map), Playground (toggles and an event log), FAQ and a footer that shows the
installed ui-pro version (read from its `package.json` at build time).

Source layout: `src/sections/*` (page sections), `src/snippets.ts` (every code sample shown on the page, so the Copy
buttons and the text cannot drift apart), `src/useBoard.ts` (the controlled-state recipe every demo uses),
`src/data.ts` (seed cards; dates are relative to today, one reminder is about a minute ahead; money uses Rs with
lakh/crore grouping), `src/components/*` (code block with Copy, lazy mount, tables, event log).

Demos below the fold mount lazily (IntersectionObserver), so the first load only renders the hero board.

## Keep it in sync

Project rule: **update `packages/ui-pro/README.md` and this site whenever `KanbanBoard` changes.** The props table and the types in
`src/sections/Reference.tsx` and `src/snippets.ts` come from `KanbanBoardProps` in the package's `index.d.ts`.

Known mismatch: the package README says the `--hkk-*` variables can be set "on the board or any ancestor". They
cannot: the package defines them on `.hk-kanban` itself, so a value on a parent is ignored. This site documents
the working way (a class passed through `className`). The package README should be corrected.

## Deploy to GitHub Pages

`.github/workflows/pages.yml` (copy it to the repository root's `.github/workflows/`):

1. Downloads the six tarballs from a **private** repository's release, with a token stored in the repository
   secret `PRO_TARBALL_TOKEN`. The token is only passed as `GH_TOKEN` to `gh`; it is never printed.
2. Runs `npm run refresh && npm run build` with `VITE_BASE=/<REPO>/` (the site's base path is read from `VITE_BASE`; default `/`).
3. Fails the job if `dist/` contains a `.tgz` or a `.map` file.
4. Uploads only `kanban-docs/dist` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages`.

Fill the placeholders `<USERNAME>`, `<REPO>` and `<PRIVATE-TARBALLS-REPO>`. `build` also writes `dist/404.html`
(a copy of `index.html`) so deep links work on Pages.

## Do not expose the package

- Never put a `.tgz` in `public/`, `dist/` or this repository. `*.tgz` and `artifacts/` are in `.gitignore`.
- The build runs with `sourcemap: false` and the default minification, so the deployed JavaScript is a minified bundle only.
- Do not publish `@usedevhooks/ui-pro` or `@usedevhooks/hooks-pro` to npm.
- Do not link to the tarballs from the site. The FAQ tells visitors to request access instead.
- **Be honest about the limit:** anyone can still download the deployed JavaScript and extract the code that runs in
  the demos. Minified code is hard to read, but it is not secret. This site makes the component visible and usable; it
  cannot stop a determined visitor from copying the bundle.

## Tests used while building

Playwright scripts (kept outside this folder) cover the add form with every field, edit, star and the Starred filter,
the reminder toast (fires once and the reminder is cleared), `strictLimits`, keyboard moves and their live
announcements, mouse drag and drop, the theme switcher, the playground event log and the Copy buttons, plus an axe-core
scan at 1400px and 390px.
