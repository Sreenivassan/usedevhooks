import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import {
  Checkbox,
  DatePicker,
  Dropdown,
  FileUploader,
  Input,
  RadioButton,
} from "@usedevhooks/ui";
import type {
  FormCreatorDateRange,
  FormCreatorField,
  FormCreatorProps,
  FormCreatorValue,
  FormCreatorValues,
} from "./types";
import "./FormCreator.css";

const ACTION_TYPES = ["submit", "reset", "button"] as const;
const INPUT_TYPES = ["text", "email", "password", "number", "url", "tel", "color", "range", "time"] as const;

const isAction = (f: FormCreatorField) => (ACTION_TYPES as readonly string[]).includes(f.type);
const isInputType = (f: FormCreatorField) => (INPUT_TYPES as readonly string[]).includes(f.type);
const labelOf = (f: FormCreatorField) => f.label ?? f.name;

/** "2026-12-31" -> local Date, anything else -> null. */
function parseIsoDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function initialValue(f: FormCreatorField): FormCreatorValue {
  const dv = f.defaultValue;
  switch (f.type) {
    case "checkbox":
      return dv === true;
    case "date":
      return typeof dv === "string" ? parseIsoDate(dv) : null;
    case "daterange":
      return { start: null, end: null };
    case "file":
      return [];
    case "color":
      return typeof dv === "string" && dv ? dv : "#000000";
    case "range":
      return typeof dv === "string" && dv ? dv : "50";
    default:
      return typeof dv === "string" ? dv : "";
  }
}

function initialValues(fields: FormCreatorField[]): FormCreatorValues {
  const out: FormCreatorValues = {};
  for (const f of fields) if (!isAction(f)) out[f.name] = initialValue(f);
  return out;
}

/** Returns an error message, or undefined when the field is fine. */
function validate(f: FormCreatorField, value: FormCreatorValue): string | undefined {
  if (f.type === "daterange") {
    const r = (value ?? { start: null, end: null }) as FormCreatorDateRange;
    if (f.required && (!r.start || !r.end)) return `${labelOf(f)} is required`;
    if (r.start && r.end && r.end.getTime() < r.start.getTime()) {
      return "The end date cannot be before the start date";
    }
    return undefined;
  }
  if (!f.required) return undefined;
  let empty: boolean;
  if (f.type === "checkbox") empty = value !== true;
  else if (f.type === "date") empty = !(value instanceof Date);
  else if (f.type === "file") empty = !Array.isArray(value) || value.length === 0;
  else empty = typeof value !== "string" || value.trim() === "";
  return empty ? `${labelOf(f)} is required` : undefined;
}

export function FormCreator({
  fields,
  title,
  subtext,
  onSubmit,
  onReset,
  submitLabel = "Submit",
  columns = 1,
  className,
}: FormCreatorProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const focusPending = useRef(false);

  const [values, setValues] = useState<FormCreatorValues>(() => initialValues(fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetKey, setResetKey] = useState(0);

  const titleId = `${uid}-title`;
  const subId = `${uid}-sub`;

  // Fields added after the first render still get their initial value.
  const valueOf = (f: FormCreatorField): FormCreatorValue =>
    Object.prototype.hasOwnProperty.call(values, f.name) ? values[f.name] : initialValue(f);

  const setValue = (name: string, v: FormCreatorValue) => {
    setValues((prev) => ({ ...prev, [name]: v }));
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  // After a failed submit, move focus to the first field with an error.
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    const target = formRef.current?.querySelector<HTMLElement>(
      '[data-fc-invalid="true"] :is(input, textarea, select, button)',
    );
    target?.focus();
  }, [errors]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const out: FormCreatorValues = {};
    for (const f of fields) {
      if (isAction(f)) continue;
      const v = valueOf(f);
      const err = validate(f, v);
      if (err) next[f.name] = err;
      out[f.name] = v;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusPending.current = true;
      return;
    }
    onSubmit?.(out);
  };

  const handleReset = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValues(initialValues(fields));
    setErrors({});
    setResetKey((k) => k + 1);
    onReset?.();
  };

  const renderValueField = (f: FormCreatorField, index: number): ReactNode => {
    const id = `${uid}-f${index}`;
    const errId = `${id}-error`;
    const helpId = `${id}-helper`;
    const error = errors[f.name];
    const value = valueOf(f);
    const describedBy = error ? errId : f.helperText ? helpId : undefined;

    const note = (
      <>
        {error && (
          <span id={errId} className="hk-input-error" role="alert">
            {error}
          </span>
        )}
        {!error && f.helperText && (
          <span id={helpId} className="hk-input-helper">
            {f.helperText}
          </span>
        )}
      </>
    );

    if (isInputType(f)) {
      return (
        <Input
          id={id}
          name={f.name}
          type={f.type}
          label={f.label}
          placeholder={f.placeholder}
          helperText={f.helperText}
          error={error}
          aria-required={f.required || undefined}
          fullWidth
          value={typeof value === "string" ? value : ""}
          onChange={(e) => setValue(f.name, e.target.value)}
        />
      );
    }

    switch (f.type) {
      case "textarea":
        return (
          <div className="hk-input-wrapper hk-input--md hk-input--full">
            {f.label && (
              <label htmlFor={id} className="hk-input-label">
                {f.label}
              </label>
            )}
            <textarea
              id={id}
              name={f.name}
              rows={4}
              className={`hk-input hk-fc-textarea ${error ? "hk-input--error" : ""}`}
              placeholder={f.placeholder}
              aria-invalid={!!error}
              aria-required={f.required || undefined}
              aria-describedby={describedBy}
              value={typeof value === "string" ? value : ""}
              onChange={(e) => setValue(f.name, e.target.value)}
            />
            {note}
          </div>
        );

      case "select":
        return (
          <div className="hk-fc-stack">
            <Dropdown
              label={f.label}
              placeholder={f.placeholder}
              options={(f.options ?? []).map((o) => ({ label: o, value: o }))}
              value={typeof value === "string" ? value : ""}
              onChange={(v) => setValue(f.name, Array.isArray(v) ? (v[0] ?? "") : v)}
              error={error}
            />
            {!error && f.helperText && (
              <span id={helpId} className="hk-input-helper">
                {f.helperText}
              </span>
            )}
          </div>
        );

      case "radio":
        return (
          <fieldset className="hk-fc-group" aria-describedby={describedBy} aria-required={f.required || undefined}>
            {f.label && <legend className="hk-input-label">{f.label}</legend>}
            <div className="hk-fc-options">
              {(f.options ?? []).map((o) => (
                <RadioButton
                  key={o}
                  name={f.name}
                  value={o}
                  label={o}
                  checked={value === o}
                  onChange={() => setValue(f.name, o)}
                />
              ))}
            </div>
            {note}
          </fieldset>
        );

      case "checkbox":
        return (
          <div className="hk-fc-stack">
            <Checkbox
              name={f.name}
              label={f.label}
              checked={value === true}
              aria-invalid={!!error}
              aria-required={f.required || undefined}
              aria-describedby={describedBy}
              onChange={(e) => setValue(f.name, e.target.checked)}
            />
            {note}
          </div>
        );

      case "date":
        return (
          <div className="hk-fc-stack">
            <DatePicker
              label={f.label}
              placeholder={f.placeholder}
              value={value instanceof Date ? value : null}
              onChange={(d) => setValue(f.name, d)}
            />
            {note}
          </div>
        );

      case "daterange": {
        const r = (value ?? { start: null, end: null }) as FormCreatorDateRange;
        return (
          <fieldset className="hk-fc-group" aria-describedby={describedBy}>
            {f.label && <legend className="hk-input-label">{f.label}</legend>}
            <div className="hk-fc-range">
              <DatePicker
                label={f.fromLabel ?? "From"}
                placeholder={f.placeholder}
                value={r.start}
                onChange={(d) => setValue(f.name, { ...r, start: d })}
              />
              <DatePicker
                label={f.toLabel ?? "To"}
                placeholder={f.placeholder}
                value={r.end}
                onChange={(d) => setValue(f.name, { ...r, end: d })}
              />
            </div>
            {note}
          </fieldset>
        );
      }

      case "file":
        return (
          <div className="hk-fc-stack">
            <FileUploader
              key={`${f.name}-${resetKey}`}
              label={f.label}
              accept={f.accept}
              multiple={f.multiple}
              onFilesSelected={(files) => setValue(f.name, files)}
            />
            {note}
          </div>
        );

      default:
        return null;
    }
  };

  const valueFields = fields.map((f, i) => ({ f, i })).filter(({ f }) => !isAction(f));
  const actions = fields.filter(isAction);
  const hasSubmitField = actions.some((f) => f.type === "submit");

  return (
    <form
      ref={formRef}
      noValidate
      className={`hk-fc ${className ?? ""}`.trim()}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtext ? subId : undefined}
      onSubmit={handleSubmit}
      onReset={handleReset}
    >
      {title && (
        <h2 id={titleId} className="hk-fc-title">
          {title}
        </h2>
      )}
      {subtext && (
        <p id={subId} className="hk-fc-subtext">
          {subtext}
        </p>
      )}

      <div className="hk-fc-grid" style={{ "--hk-fc-cols": columns } as CSSProperties}>
        {valueFields.map(({ f, i }) => (
          <div
            key={`${f.name}-${i}`}
            className={`hk-fc-field ${f.fullWidth ? "hk-fc-field--full" : ""}`.trim()}
            data-fc-invalid={errors[f.name] ? "true" : undefined}
          >
            {renderValueField(f, i)}
          </div>
        ))}
      </div>

      <div className="hk-fc-actions">
        {!hasSubmitField && (
          <button type="submit" className="hk-btn hk-fc-btn">
            {submitLabel}
          </button>
        )}
        {actions.map((f, i) => (
          <button
            key={`${f.name}-${i}`}
            type={f.type as "submit" | "reset" | "button"}
            className={`hk-btn hk-fc-btn ${f.type === "submit" ? "" : "hk-fc-btn--secondary"}`.trim()}
            onClick={f.type === "button" ? f.onClick : undefined}
          >
            {f.type === "submit" ? (f.label ?? submitLabel) : labelOf(f)}
          </button>
        ))}
      </div>
    </form>
  );
}

FormCreator.displayName = "FormCreator";
