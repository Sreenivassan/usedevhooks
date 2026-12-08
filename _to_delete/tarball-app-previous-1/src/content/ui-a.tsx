import { useState } from "react";
import {
  ArrowRightIcon, Button, Calendar, Camera, Checkbox, DatePicker, DateRangePicker, DateTimePicker, DateTimeRangePicker,
  Dropdown, FileUploader, Input, RadioButton, Toggle, fmtDateTimeShort, fmtDate,
  type CalendarEvent, type DateRange,
} from "@usedevhooks/ui";
import { useCamera } from "@usedevhooks/hooks-pro";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, useLog } from "../demos/kit";
import { isoDay } from "../demos/data";

const PKG = "@usedevhooks/ui";
const IMPORT = `import "@usedevhooks/ui/styles"; // once, in main.tsx`;

/* ------------------------------------------------------------------ Button */
function ButtonDemo() {
  const [n, setN] = useState(0);
  return (
    <Demo title="Plain, node icon and image icon" hint="Button only takes onClick, children, icon and className. There is no disabled or variant prop.">
      <div className="row">
        <Button onClick={() => setN((v) => v + 1)}>Save order</Button>
        <Button icon={<ArrowRightIcon size={16} />} onClick={() => setN((v) => v + 1)}>Next</Button>
        <Button icon={`data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#3b82f6"/></svg>')}`} onClick={() => setN((v) => v + 1)}>Image icon</Button>
      </div>
      <Stats><Stat label="clicks" value={n} /></Stats>
    </Demo>
  );
}

/* ------------------------------------------------------------------- Input */
function InputDemo() {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [qty, setQty] = useState("");
  return (
    <Demo title="Label, error, helper text, filters and thousands format" hint="Type 1250000 in Amount. The grouping is in threes (1,250,000), not the Indian 12,50,000. Format it yourself with Intl.NumberFormat('en-IN') when you need lakh and crore.">
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <Input label="Customer" placeholder="Kovai Textiles" value={name} onChange={(e) => setName(e.target.value)} helperText="As on the GST invoice" fullWidth />
        <Input label="Customer (error state)" value="" onChange={() => undefined} error="Customer is required" fullWidth />
        <Input label="Amount (Rs)" format="thousands" placeholder="1,000,000" value={amount} onChange={(e) => setAmount(e.target.value)} fullWidth />
        <Input label="Quantity (digits only)" allow="numeric" size="sm" value={qty} onChange={(e) => setQty(e.target.value)} fullWidth />
      </div>
      <Stats><Stat label="amount (raw)" value={amount || "empty"} /><Stat label="amount as Rs (en-IN)" value={amount ? fmtRs(Number(amount.replace(/,/g, ""))) : "empty"} /></Stats>
    </Demo>
  );
}

/* ---------------------------------------------------------------- Checkbox */
function CheckboxDemo() {
  const [agree, setAgree] = useState(false);
  const [gst, setGst] = useState(true);
  return (
    <Demo title="Controlled checkboxes">
      <div className="row" style={{ gap: 16 }}>
        <Checkbox label="I accept the terms" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <Checkbox label="Include GST invoice" checked={gst} onChange={(e) => setGst(e.target.checked)} />
        <Checkbox label="Disabled" disabled />
      </div>
      <Stats><Stat label="agree" value={String(agree)} /><Stat label="gst" value={String(gst)} /></Stats>
    </Demo>
  );
}

/* ------------------------------------------------------------------ Toggle */
function ToggleDemo() {
  const [wifi, setWifi] = useState(false);
  const [alerts, setAlerts] = useState(true);
  return (
    <Demo title="Switches with the label on any side">
      <div className="row" style={{ gap: 24, alignItems: "flex-start" }}>
        <Toggle label="Delay alerts" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />
        <Toggle label="Left label" labelPosition="left" checked={wifi} onChange={(e) => setWifi(e.target.checked)} />
        <Toggle label="Top label" labelPosition="top" />
        <Toggle label="Bottom label" labelPosition="bottom" />
      </div>
      <Stats><Stat label="delay alerts" value={alerts ? "on" : "off"} /></Stats>
    </Demo>
  );
}

/* ------------------------------------------------------------- RadioButton */
function RadioDemo() {
  const [speed, setSpeed] = useState("standard");
  const options: Array<[string, string]> = [["standard", "Standard (4 to 6 days)"], ["express", "Express (2 days)"], ["overnight", "Overnight"]];
  return (
    <Demo title="A radio group shares one name">
      <div role="radiogroup" aria-label="Delivery speed" style={{ display: "grid", gap: 8 }}>
        {options.map(([v, label]) => (
          <RadioButton key={v} name="speed" label={label} value={v} checked={speed === v} onChange={() => setSpeed(v)} />
        ))}
      </div>
      <Stats><Stat label="selected" value={speed} /></Stats>
    </Demo>
  );
}

/* ---------------------------------------------------------------- Dropdown */
const COURIERS = [
  { label: "SwiftEx", value: "swiftex" }, { label: "RoadRun", value: "roadrun" }, { label: "AeroPost", value: "aeropost" },
  { label: "Coastal Freight", value: "coastal" }, { label: "Hill Express (paused)", value: "hill", disabled: true },
];
function DropdownDemo() {
  const [one, setOne] = useState<string>("");
  const [many, setMany] = useState<string[]>(["swiftex"]);
  return (
    <Demo title="Single, searchable and multi-select">
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        <Dropdown label="Courier (searchable)" searchable options={COURIERS} value={one} onChange={(v) => setOne(v as string)} placeholder="Pick a courier" />
        <Dropdown label="Couriers (multi)" multiSelect options={COURIERS} value={many} onChange={(v) => setMany(v as string[])} />
      </div>
      <Stats><Stat label="single" value={one || "none"} /><Stat label="multi" value={many.length ? many.join(", ") : "none"} /></Stats>
    </Demo>
  );
}

/* ------------------------------------------------------------ FileUploader */
function FileDemo() {
  const [files, setFiles] = useState<File[]>([]);
  const { lines, push } = useLog(8);
  return (
    <Demo title="Drop or choose files (images, PDFs up to 2 MB)" hint="Files stay in your browser. Nothing is uploaded anywhere.">
      <FileUploader label="Attach documents" accept="image/*,.pdf" multiple maxSize={2 * 1024 * 1024} onFilesSelected={(f) => { setFiles(f); push(`onFilesSelected: ${f.length} file(s)`); }} />
      <Stats><Stat label="files" value={files.length} /><Stat label="total size" value={`${(files.reduce((s, f) => s + f.size, 0) / 1024).toFixed(1)} KB`} /></Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* ------------------------------------------------------------------ Camera */
function CameraDemo() {
  const camera = useCamera({ facingMode: "user", mirror: true });
  const { lines, push } = useLog(6);
  return (
    <Demo title="Ready-made camera UI driven by useCamera()" hint="Needs https or localhost and your permission. Photos stay in memory only.">
      <Camera camera={camera} aspectRatio="4 / 3" captureOptions={{ type: "image/jpeg", quality: 0.8, maxWidth: 640 }} onCapture={(p) => push(`photo ${p.width}x${p.height} ${Math.round(p.blob.size / 1024)} KB`)} />
      <Log lines={lines} label="Capture log" />
    </Demo>
  );
}

/* ---------------------------------------------------------------- Calendar */
function CalendarDemo() {
  const [date, setDate] = useState(isoDay(0));
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: "e1", date: isoDay(1), title: "Dealer call: Madurai", time: "10:30" },
    { id: "e2", date: isoDay(3), title: "Pack Erode Spinners order", description: `Value ${fmtRs(2250000)}` },
  ]);
  const { lines, push } = useLog(6);
  return (
    <Demo title="Month picker with add, edit and delete" hint="Pick a day to see its events, then add one. The add/edit/delete callbacks only report; you keep the list.">
      <Calendar
        value={date} onChange={setDate} events={events} addEvent
        onAddEvent={(e) => { setEvents((l) => [...l, e]); push(`added "${e.title}" on ${e.date}`); }}
        onEditEvent={(e) => { setEvents((l) => l.map((x) => (x.id === e.id ? e : x))); push(`edited "${e.title}"`); }}
        onDeleteEvent={(e) => { setEvents((l) => l.filter((x) => x.id !== e.id)); push(`deleted "${e.title}"`); }}
      />
      <Stats><Stat label="value" value={date} /><Stat label="events" value={events.length} /></Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* ----------------------------------------------------------- Date pickers */
function PickersDemo() {
  const [d, setD] = useState<Date | null>(null);
  const [dt, setDt] = useState<Date | null>(null);
  const [r, setR] = useState<DateRange>({ start: null, end: null });
  const [rt, setRt] = useState<DateRange>({ start: null, end: null });
  return (
    <Demo title="The four pickers, controlled">
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <DatePicker label="Dispatch date" value={d} onChange={setD} />
        <DateTimePicker label="Pickup slot" value={dt} onChange={setDt} />
        <DateRangePicker label="Billing period" value={r} onChange={setR} />
        <DateTimeRangePicker label="Warehouse shift" value={rt} onChange={setRt} position="bottom" />
      </div>
      <Stats>
        <Stat label="DatePicker" value={fmtDate(d) || "none"} />
        <Stat label="DateTimePicker" value={fmtDateTimeShort(dt) || "none"} />
        <Stat label="range" value={r.start ? `${fmtDate(r.start)} to ${r.end ? fmtDate(r.end) : "..."}` : "none"} />
        <Stat label="time range" value={rt.start ? `${fmtDateTimeShort(rt.start)} to ${rt.end ? fmtDateTimeShort(rt.end) : "..."}` : "none"} />
      </Stats>
    </Demo>
  );
}

const sig = (s: string) => s;

export const UI_A: HookDoc[] = [
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "Button", name: "Button", pkg: PKG, tier: "free",
    summary: "A button with an optional leading icon, given either as an image URL or as any React node.",
    keywords: ["button", "click", "icon", "action", "cta"],
    when: ["You want a styled action button with an icon, without building one.", "The icon is an inline SVG component (`icon={<MyIcon />}`) or an image path (`icon=\"/logo.svg\"`)."],
    minimal: `import { Button } from "@usedevhooks/ui";\n\n<Button onClick={() => save()}>Save</Button>`,
    signature: sig(`interface ButtonProps {\n  onClick: () => void;\n  children: ReactNode;\n  icon?: string | ReactNode;\n  className?: string;\n}\ndeclare function Button(props: ButtonProps): JSX.Element;`),
    Demo: ButtonDemo, demoTitle: "Three buttons, one click counter",
    api: [{ title: "Props", rows: [
      { name: "onClick", type: "() => void", desc: "Click handler. It receives no event.", required: true },
      { name: "children", type: "ReactNode", desc: "Label or content.", required: true },
      { name: "icon", type: "string | ReactNode", desc: "A string renders an `<img src>`; a node renders as is, before the label." },
      { name: "className", type: "string", default: "\"\"", desc: "Extra class on the `<button>`." },
    ] }],
    examples: [{ title: "Icon from the icons package", desc: "`@usedevhooks/ui` re-exports `ArrowLeftIcon`, `ArrowRightIcon` and `CalendarIcon`.", code: `import { Button, ArrowRightIcon } from "@usedevhooks/ui";\n\n<Button icon={<ArrowRightIcon size={16} />} onClick={next}>Next</Button>` }],
    gotchas: ["`onClick` is typed `() => void`, so the click event is not passed to it.", "There is no `disabled`, `type` or variant prop. If you need them, wrap a native `<button>` instead.", "The stylesheet must be imported once (`@usedevhooks/ui/styles`) or the button renders unstyled."],
    related: ["Input", "Toggle"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "Input", name: "Input", pkg: PKG, tier: "free",
    summary: "A text input with label, error and helper text, three sizes, and character filtering or thousands formatting.",
    keywords: ["input", "text", "field", "form", "numeric", "format", "label"],
    when: ["You need a labelled text field with an error line and helper text.", "The value must be digits only, or shown with thousands separators."],
    minimal: `import { Input } from "@usedevhooks/ui";\n\n<Input label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />`,
    signature: sig(`interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {\n  label?: string;\n  error?: string;\n  helperText?: string;\n  size?: "sm" | "md" | "lg";\n  fullWidth?: boolean;\n  allow?: "numeric" | "numeric-comma";\n  format?: "thousands";\n}\ndeclare const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>>;`),
    Demo: InputDemo, demoTitle: "Label, error, helper text, filters and thousands format",
    api: [{ title: "Props", rows: [
      { name: "label", type: "string", desc: "Visible label above the input." },
      { name: "error", type: "string", desc: "Error message. Also styles the input as invalid." },
      { name: "helperText", type: "string", desc: "Hint below the input. Hidden while `error` is set." },
      { name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", desc: "Size variant." },
      { name: "fullWidth", type: "boolean", default: "false", desc: "Stretch to the container width." },
      { name: "allow", type: "\"numeric\" | \"numeric-comma\"", desc: "Restrict what can be typed or pasted." },
      { name: "format", type: "\"thousands\"", desc: "Group digits with commas while typing, in threes (`1,250,000`)." },
      { name: "...rest", type: "InputHTMLAttributes", desc: "Any native input prop, and a forwarded `ref`." },
    ] }],
    examples: [{ title: "Strip the commas before you use the number", desc: "With `format=\"thousands\"` the value in state contains commas.", code: `const [amount, setAmount] = useState("");\n\n<Input label="Amount" format="thousands" value={amount} onChange={(e) => setAmount(e.target.value)} />\n\nconst rupees = Number(amount.replace(/,/g, ""));` }],
    gotchas: ["`format=\"thousands\"` groups in threes: 12,50,000 is shown as 1,250,000. It does not follow the Indian lakh/crore style.", "The formatted string is the value, commas included. Remove them before parsing.", "Controlled usage: pass `value` and `onChange` together."],
    related: ["Dropdown", "Checkbox", "useValidation"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "Checkbox", name: "Checkbox", pkg: PKG, tier: "free",
    summary: "An accessible checkbox with an optional label. It forwards every native checkbox prop.",
    keywords: ["checkbox", "check", "tick", "form", "boolean"],
    when: ["A yes/no field in a form.", "A list of independent options where several can be on."],
    minimal: `import { Checkbox } from "@usedevhooks/ui";\n\n<Checkbox label="I agree" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />`,
    signature: sig(`interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {\n  label?: string;\n}\ndeclare const Checkbox: FC<CheckboxProps>;`),
    Demo: CheckboxDemo, demoTitle: "Controlled and disabled checkboxes",
    api: [{ title: "Props", rows: [
      { name: "label", type: "string", desc: "Visible label." },
      { name: "...rest", type: "InputHTMLAttributes", desc: "`checked`, `onChange`, `disabled`, `name` and the other native props, except `type`." },
    ] }],
    examples: [{ title: "Select all", desc: "Derive the parent state from the children.", code: `<Checkbox label="All couriers" checked={all} onChange={(e) => setAll(e.target.checked)} />` }],
    gotchas: ["The label is a plain string, not a node.", "`type` is fixed to checkbox. For a switch look, use `Toggle`."],
    related: ["Toggle", "RadioButton"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "Toggle", name: "Toggle", pkg: PKG, tier: "free",
    summary: "An on/off switch built on a checkbox, with the label on any of the four sides.",
    keywords: ["toggle", "switch", "on off", "setting", "boolean"],
    when: ["A setting that takes effect immediately.", "You want the label left, right, above or below the switch."],
    minimal: `import { Toggle } from "@usedevhooks/ui";\n\n<Toggle label="Alerts" checked={on} onChange={(e) => setOn(e.target.checked)} />`,
    signature: sig(`interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {\n  label?: string;\n  labelPosition?: "left" | "right" | "top" | "bottom";\n}\ndeclare const Toggle: FC<ToggleProps>;`),
    Demo: ToggleDemo, demoTitle: "Four label positions",
    api: [{ title: "Props", rows: [
      { name: "label", type: "string", desc: "Visible label text." },
      { name: "labelPosition", type: "\"left\" | \"right\" | \"top\" | \"bottom\"", default: "\"right\"", desc: "Where the label sits relative to the switch." },
      { name: "...rest", type: "InputHTMLAttributes", desc: "Native checkbox props: `checked`, `onChange`, `disabled`." },
    ] }],
    examples: [{ title: "Persist a setting", desc: "Pair it with `useStorage` from the free hooks package.", code: `const [alerts, setAlerts] = useStorage("alerts", true);\n<Toggle label="Delay alerts" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />` }],
    gotchas: ["It is a checkbox underneath, so the change event reads `e.target.checked`."],
    related: ["Checkbox", "useStorage"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "RadioButton", name: "RadioButton", pkg: PKG, tier: "free",
    summary: "An accessible radio button with an optional label. Group several by sharing a name.",
    keywords: ["radio", "choice", "option", "form", "group"],
    when: ["The user must pick exactly one of a few visible options."],
    minimal: `import { RadioButton } from "@usedevhooks/ui";\n\n<RadioButton name="speed" label="Express" value="express" checked={speed === "express"} onChange={() => setSpeed("express")} />`,
    signature: sig(`interface RadioButtonProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {\n  label?: string;\n}\ndeclare const RadioButton: FC<RadioButtonProps>;`),
    Demo: RadioDemo, demoTitle: "Delivery speed",
    api: [{ title: "Props", rows: [
      { name: "label", type: "string", desc: "Visible label." },
      { name: "...rest", type: "InputHTMLAttributes", desc: "`name`, `value`, `checked`, `onChange`, `disabled`." },
    ] }],
    examples: [{ title: "Map over options", desc: "Keep the options in an array.", code: `{OPTIONS.map((o) => (\n  <RadioButton key={o} name="speed" label={o} value={o} checked={speed === o} onChange={() => setSpeed(o)} />\n))}` }],
    gotchas: ["Give every radio in a group the same `name`.", "Wrap the group in an element with `role=\"radiogroup\"` and an `aria-label` for screen readers."],
    related: ["Checkbox", "Dropdown"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "Dropdown", name: "Dropdown", pkg: PKG, tier: "free",
    summary: "A select with optional search, multi-select and full keyboard navigation.",
    keywords: ["dropdown", "select", "combobox", "multi", "search", "options"],
    when: ["Choosing from more options than fit as radios.", "Several values can be chosen (`multiSelect`) or the list needs filtering (`searchable`)."],
    minimal: `import { Dropdown } from "@usedevhooks/ui";\n\n<Dropdown label="Courier" options={[{ label: "SwiftEx", value: "swiftex" }]} value={v} onChange={(x) => setV(x as string)} />`,
    signature: sig(`interface DropdownOption { label: string; value: string; disabled?: boolean }\ninterface DropdownProps {\n  options: DropdownOption[];\n  value?: string | string[];\n  onChange?: (value: string | string[]) => void;\n  placeholder?: string;\n  multiSelect?: boolean;\n  searchable?: boolean;\n  disabled?: boolean;\n  label?: string;\n  error?: string;\n  className?: string;\n}\ndeclare const Dropdown: FC<DropdownProps>;`),
    Demo: DropdownDemo, demoTitle: "Single searchable and multi-select dropdowns",
    api: [{ title: "Props", rows: [
      { name: "options", type: "DropdownOption[]", desc: "`{ label, value, disabled? }` items.", required: true },
      { name: "value", type: "string | string[]", desc: "Selected value, or values when `multiSelect`." },
      { name: "onChange", type: "(value: string | string[]) => void", desc: "Called with the new selection." },
      { name: "placeholder", type: "string", default: "\"Select…\"", desc: "Shown when nothing is selected." },
      { name: "multiSelect", type: "boolean", default: "false", desc: "Allow several selections." },
      { name: "searchable", type: "boolean", default: "false", desc: "Show a filter input." },
      { name: "disabled", type: "boolean", default: "false", desc: "Disable the control." },
      { name: "label", type: "string", desc: "Label above the trigger." },
      { name: "error", type: "string", desc: "Error message." },
      { name: "className", type: "string", default: "\"\"", desc: "Extra class." },
    ] }],
    examples: [{ title: "Typed single value", desc: "`onChange` is typed as `string | string[]`, so narrow it.", code: `<Dropdown options={opts} value={courier} onChange={(v) => setCourier(v as string)} />` }],
    gotchas: ["`onChange` gives `string | string[]`. Cast or narrow it for your mode.", "In `multiSelect`, `value` must be an array.", "Options marked `disabled` are shown but cannot be chosen."],
    related: ["Input", "RadioButton", "Table"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "FileUploader", name: "FileUploader", pkg: PKG, tier: "free",
    summary: "A drag-and-drop file picker with image previews, type filtering and a size limit.",
    keywords: ["file", "upload", "drag", "drop", "image", "attachment"],
    when: ["Users attach documents or images to a form.", "You want a size and type check before anything is sent."],
    minimal: `import { FileUploader } from "@usedevhooks/ui";\n\n<FileUploader accept="image/*,.pdf" maxSize={5 * 1024 * 1024} onFilesSelected={(files) => setFiles(files)} />`,
    signature: sig(`interface FileUploaderProps {\n  onFilesSelected?: (files: File[]) => void;\n  accept?: string;\n  multiple?: boolean;\n  maxSize?: number;\n  disabled?: boolean;\n  label?: string;\n  className?: string;\n}\ndeclare const FileUploader: FC<FileUploaderProps>;`),
    Demo: FileDemo, demoTitle: "Drop files here",
    api: [{ title: "Props", rows: [
      { name: "onFilesSelected", type: "(files: File[]) => void", desc: "Called with the current file list." },
      { name: "accept", type: "string", desc: "Accepted types, e.g. `image/*,.pdf`." },
      { name: "multiple", type: "boolean", default: "false", desc: "Allow several files." },
      { name: "maxSize", type: "number", desc: "Largest file in bytes." },
      { name: "disabled", type: "boolean", default: "false", desc: "Disable the dropzone." },
      { name: "label", type: "string", desc: "Label above the dropzone." },
      { name: "className", type: "string", default: "\"\"", desc: "Extra class." },
    ] }],
    examples: [{ title: "Send with FormData", desc: "The component does not upload. You do.", code: `const fd = new FormData();\nfiles.forEach((f) => fd.append("files", f));\nawait fetch("/api/upload", { method: "POST", body: fd });` }],
    gotchas: ["It only collects `File` objects. Uploading is up to you.", "`maxSize` is in bytes: 2 MB is `2 * 1024 * 1024`."],
    related: ["Input", "Camera"],
  },
  {
    kind: "component", stage: "light", category: "Media", importNote: IMPORT, slug: "Camera", name: "Camera", pkg: PKG, tier: "free",
    summary: "A camera UI with preview, permission states, shutter, front/back flip, a device picker and a photo strip.",
    keywords: ["camera", "photo", "capture", "webcam", "selfie", "video"],
    when: ["You need a photo capture screen (profile photo, proof of delivery).", "You already use `useCamera()` and want a ready-made interface for it."],
    minimal: `import { Camera } from "@usedevhooks/ui";\nimport { useCamera } from "@usedevhooks/hooks-pro";\n\nconst camera = useCamera();\n<Camera camera={camera} onCapture={(photo) => upload(photo.blob)} />`,
    signature: sig(`interface CameraProps {\n  camera: CameraController;\n  onCapture?: (photo: CameraPhotoData) => void;\n  captureOptions?: CameraCaptureSettings;\n  aspectRatio?: string;\n  showDeviceSelect?: boolean;\n  showFlip?: boolean;\n  showGallery?: boolean;\n  maxPhotos?: number;\n  startLabel?: string;\n  className?: string;\n}\ndeclare function Camera(props: CameraProps): JSX.Element;`),
    Demo: CameraDemo, demoTitle: "Start the camera and take a photo",
    api: [{ title: "Props", rows: [
      { name: "camera", type: "CameraController", desc: "Normally `useCamera()` from `@usedevhooks/hooks-pro`.", required: true },
      { name: "onCapture", type: "(photo: CameraPhotoData) => void", desc: "Called with each photo: `blob`, `dataUrl`, `width`, `height`, `type`, `takenAt`, plus location fields when enabled." },
      { name: "captureOptions", type: "{ type?, quality?, mirror?, maxWidth? }", desc: "Passed to `capture()`." },
      { name: "aspectRatio", type: "string", default: "\"16 / 9\"", desc: "CSS aspect-ratio of the preview." },
      { name: "showDeviceSelect", type: "boolean", default: "true", desc: "Camera picker when there is more than one camera." },
      { name: "showFlip", type: "boolean", default: "true", desc: "Front/back switch button." },
      { name: "showGallery", type: "boolean", default: "true", desc: "Photo strip with download and delete." },
      { name: "maxPhotos", type: "number", default: "12", desc: "Photos kept in the strip." },
      { name: "startLabel", type: "string", default: "\"Start camera\"", desc: "Text of the start button." },
      { name: "className", type: "string", desc: "Extra class." },
    ] }],
    examples: [{ title: "Photos with the place they were taken", desc: "Create the hook with `latLong` and `location` and each photo carries a caption.", code: `const camera = useCamera({ facingMode: "user", latLong: true, location: true });\n<Camera camera={camera} aspectRatio="4 / 3" />` }],
    gotchas: ["The camera works only on https or localhost, and the browser asks for permission.", "`useCamera` lives in the private `@usedevhooks/hooks-pro`. The component itself is free, but it needs a controller with the same shape.", "Photos are kept in memory only. Save the `blob` yourself."],
    related: ["useCamera", "FileUploader"],
  },
  {
    kind: "component", stage: "light", category: "Dates", importNote: IMPORT, slug: "Calendar", name: "Calendar", pkg: PKG, tier: "free",
    summary: "A month calendar with event markers, reminders and an optional add, edit and delete modal.",
    keywords: ["calendar", "month", "events", "reminder", "date", "schedule"],
    when: ["A compact month view with a few events per day.", "You need add/edit/delete without building the modal. For week planners and meeting rooms use `CalendarPro`."],
    minimal: `import { Calendar } from "@usedevhooks/ui";\n\n<Calendar value={date} onChange={setDate} events={events} addEvent onAddEvent={(e) => save(e)} />`,
    signature: sig(`interface CalendarEvent { id: string; date: string; title: string; time?: string; description?: string }\ninterface CalendarProps {\n  value?: string;\n  onChange?: (date: string) => void;\n  events?: CalendarEvent[];\n  onEventReminder?: (event: CalendarEvent) => void;\n  addEvent?: boolean;\n  onAddEvent?: (event: CalendarEvent) => void;\n  onEditEvent?: (event: CalendarEvent) => void;\n  onDeleteEvent?: (event: CalendarEvent) => void;\n  className?: string;\n}\ndeclare const Calendar: FC<CalendarProps>;`),
    Demo: CalendarDemo, demoTitle: "Click a day, then add an event",
    api: [{ title: "Props", rows: [
      { name: "value", type: "string", desc: "Selected date as `YYYY-MM-DD`." },
      { name: "onChange", type: "(date: string) => void", desc: "Fired when a day is picked." },
      { name: "events", type: "CalendarEvent[]", default: "[]", desc: "Events to mark." },
      { name: "onEventReminder", type: "(event) => void", desc: "Fires when a timed event reminder is due." },
      { name: "addEvent", type: "boolean", default: "false", desc: "Enable the add/edit/delete UI." },
      { name: "onAddEvent", type: "(event) => void", desc: "An event was added." },
      { name: "onEditEvent", type: "(event) => void", desc: "An event was edited." },
      { name: "onDeleteEvent", type: "(event) => void", desc: "An event was deleted." },
      { name: "className", type: "string", default: "\"\"", desc: "Extra class." },
    ] }],
    examples: [{ title: "Toast on reminder", desc: "Combine with `useToast`.", code: `const { addToast } = useToast();\n<Calendar events={events} onEventReminder={(e) => addToast({ type: "info", message: e.title })} />` }],
    gotchas: ["Dates are `YYYY-MM-DD` strings, unlike the pickers which use `Date`.", "The add/edit/delete callbacks only report. Store the list yourself."],
    related: ["DatePicker", "CalendarPro", "Toast"],
  },
  {
    kind: "component", stage: "light", category: "Dates", importNote: IMPORT, slug: "DatePicker", name: "DatePicker", pkg: PKG, tier: "free",
    summary: "Four popover pickers on native Date objects: a date, a date and time, a range, and a range with times.",
    keywords: ["date", "picker", "time", "range", "datetime", "DateRangePicker", "DateTimePicker", "DateTimeRangePicker"],
    when: ["A single date, a date with time, or a start-to-end range.", "You prefer native `Date` values over strings."],
    minimal: `import { DatePicker, DateRangePicker } from "@usedevhooks/ui";\n\n<DatePicker label="Start" value={d} onChange={setD} />\n<DateRangePicker label="Stay" value={range} onChange={setRange} />`,
    signature: sig(`interface DateRange { start: Date | null; end: Date | null }\ntype PopPosition = "auto" | "left" | "right" | "top" | "bottom";\ninterface DatePickerProps { value?: Date | null; onChange?: (d: Date | null) => void; label?: string; placeholder?: string; position?: PopPosition }\ninterface DateRangePickerProps { value?: DateRange | null; onChange?: (r: DateRange) => void; label?: string; position?: PopPosition }\ndeclare function DatePicker(p: DatePickerProps): JSX.Element;\ndeclare function DateTimePicker(p: DatePickerProps): JSX.Element;\ndeclare function DateRangePicker(p: DateRangePickerProps): JSX.Element;\ndeclare function DateTimeRangePicker(p: DateRangePickerProps): JSX.Element;`),
    Demo: PickersDemo, demoTitle: "All four pickers",
    api: [{ title: "Common props", rows: [
      { name: "value", type: "Date | null (ranges: DateRange | null)", desc: "Controlled value. Omit for uncontrolled." },
      { name: "onChange", type: "(d: Date | null) => void (ranges: (r: DateRange) => void)", desc: "Fired on selection." },
      { name: "label", type: "string", desc: "Label above the trigger." },
      { name: "placeholder", type: "string", default: "\"Pick a date\" / \"Pick date & time\"", desc: "Single-value pickers only." },
      { name: "position", type: "PopPosition", default: "\"auto\"", desc: "Popover placement. `auto` flips to stay on screen." },
    ], note: "`fmtDate`, `fmtTime` and `fmtDateTimeShort` format a picker value for display." }],
    examples: [{ title: "Send to an API", desc: "Serialise a picked date with `formatDate`.", code: `formatDate(date, { convert: true, timeZone: "Asia/Kolkata" }); // "2026/12/24"` }],
    gotchas: ["`DateRange` can have `end: null` while the user is still choosing.", "The popover is collision-aware. Pass `position` only to force a side."],
    related: ["Calendar", "formatDate"],
  },
];
