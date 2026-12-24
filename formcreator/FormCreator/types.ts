import type { ReactNode } from "react";

/** Every `type` a field can have. */
export type FormCreatorFieldType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "url"
  | "tel"
  | "color"
  | "range"
  | "time"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "daterange"
  | "file"
  | "submit"
  | "reset"
  | "button";

/** Start and end of a `daterange` field. */
export interface FormCreatorDateRange {
  start: Date | null;
  end: Date | null;
}

/** The value of one field as passed to `onSubmit`. */
export type FormCreatorValue =
  | string
  | boolean
  | Date
  | File[]
  | FormCreatorDateRange
  | null;

/** What `onSubmit` receives: one entry per value field, keyed by `name`. */
export type FormCreatorValues = Record<string, FormCreatorValue>;

export interface FormCreatorField {
  /** Kind of field. */
  type: FormCreatorFieldType;
  /** Key of the value in `onSubmit`. Must be unique within the form. */
  name: string;
  /** Visible label. For `submit`, `reset` and `button` it is the button text. */
  label?: string;
  /** Hint shown inside the control. */
  placeholder?: string;
  /** Hint shown under the control. */
  helperText?: string;
  /** Blocks submit while the field is empty. */
  required?: boolean;
  /** Choices for `select` and `radio`. */
  options?: string[];
  /**
   * Initial value: a boolean for `checkbox`, a string for every other type
   * (a `date` takes an ISO string such as "2026-12-31").
   */
  defaultValue?: string | boolean;
  /** Allowed files for `file`, for example "image/*,.pdf". */
  accept?: string;
  /** Allow more than one file for `file`. */
  multiple?: boolean;
  /** Runs when a `button` field is pressed. It does not submit the form. */
  onClick?: () => void;
  /** With `columns` of 2 or 3, take the whole row. */
  fullWidth?: boolean;
  /** Label of the start date input of a `daterange` (default "From"). */
  fromLabel?: string;
  /** Label of the end date input of a `daterange` (default "To"). */
  toLabel?: string;
}

export interface FormCreatorProps {
  /** Fields in display order. */
  fields: FormCreatorField[];
  /** Heading above the form. Also names the form for screen readers. */
  title?: string;
  /** Short text under the heading. */
  subtext?: ReactNode;
  /** Called with the values once every check passes. */
  onSubmit?: (values: FormCreatorValues) => void;
  /** Called after Reset has restored the initial values. */
  onReset?: () => void;
  /** Text of the automatic Submit button. Default "Submit". */
  submitLabel?: string;
  /** Fields per row. Default 1. */
  columns?: 1 | 2 | 3;
  /** Extra class on the `<form>`. */
  className?: string;
}
