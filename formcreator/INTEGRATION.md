# Adding FormCreator to @usedevhooks/ui-pro

These four files are the whole component. They have not been added to the monorepo yet,
because `packages/ui-pro` was not connected to this session.

## 1. Copy the files

```
packages/ui-pro/src/components/FormCreator/
  FormCreator.tsx
  FormCreator.css
  types.ts
  index.ts
```

Use the folder name and location your other ui-pro components use (for example next to `KanbanBoard`).

## 2. Export it

In `packages/ui-pro/src/index.ts`:

```ts
export { FormCreator } from "./components/FormCreator";
export type {
  FormCreatorDateRange,
  FormCreatorField,
  FormCreatorFieldType,
  FormCreatorProps,
  FormCreatorValue,
  FormCreatorValues,
} from "./components/FormCreator";
```

That is the six type names the guide lists under Install.

## 3. Check the build

- `FormCreator.tsx` imports its controls from `@usedevhooks/ui`, which is already a peer
  dependency of ui-pro. Nothing to add to `package.json`.
- `FormCreator.tsx` imports `./FormCreator.css`. If your other ui-pro components pull their CSS in a
  different way (a shared `styles.css`, a `tsup` `injectStyle` option), follow that instead, so the
  rules end up in `dist/index.css` (`@usedevhooks/ui-pro/styles`).
- It uses `useId` (React 18+). `@usedevhooks/ui` already does too (its `Input` uses it), so the
  real minimum is React 18 even though the peer range says `>=17`. Consider raising the range.
- The package has no `"use client"` directive. A Next.js App Router page that renders
  `FormCreator` needs `"use client"` at the top of the file that uses it.

## 4. Behaviour to know about

- Submit / Reset / custom buttons are plain `<button>` elements with the ui `hk-btn` class, not the
  ui `Button`, because ui's `Button` has no `type` prop and is full width.
- `daterange` renders two ui `DatePicker`s (start and end), not one `DateRangePicker`.
  The labels come from `fromLabel` / `toLabel` (default "From" and "To").
- Validation is `required` only, plus a check that a date range does not end before it starts.
  Native browser validation is switched off (`noValidate`), so there is no email or URL format check.
- Colours can be changed with `--hk-fc-accent`, `--hk-fc-accent-hover`, `--hk-fc-error`,
  `--hk-fc-muted` and `--hk-fc-gap` on the form (`className`).

## 5. Known problems in `@usedevhooks/ui` (not in FormCreator)

- `DatePicker` has no accessible link between its visible label and its trigger button, so a screen
  reader announces "Pick a date" and not the field name.
- `FileUploader`'s drop zone has `aria-label="Upload files"`, which does not contain its visible text
  (axe: label-content-name-mismatch).
- Its placeholder, hint and link colours are below AA contrast on white; FormCreator.css overrides
  them inside a FormCreator only.

## What was tested

Against the real `@usedevhooks/ui` 1.0.0 tarball, in Chromium, every example in the guide: required
errors, error clearing, focus on the first error, two columns and the mobile layout, select, radio,
checkbox, default values, Reset, a custom button, Enter to submit, dates, a date range (including end
before start), single and multiple files, and the shape of every submitted value. axe-core (WCAG 2.1 AA)
reports no problems in FormCreator itself at 1100px and 390px, with and without errors showing.
