# Dispatch · Overview

Dark-first admin dashboard (orders / fulfilment). Vite + React, plain CSS, no UI or chart libraries.

    npm install
    npm run dev

- `src/data.js`   every piece of content (registries, orders, copy, icons). Edit it and the screen changes.
- `src/tokens.css` design tokens, dark and light. Theme is one `data-theme` attribute on `<html>`.
- `src/app.css`   layout and components; colours come only from tokens.
- `src/charts.jsx` hand-drawn SVG charts computed from the data.
- Bottom of the page: "Preview state" switch (Live / Loading / Error) for design review.
