import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "cn";
import { ChevronDown, CircleAlert } from "lucide-react";

/*
 * Form controls for public forms on light surfaces. They are native elements
 * (input, select, textarea, radio, checkbox) so a form works before or
 * without JavaScript, and each control is wired to its label, hint and error
 * through ids: `${id}-hint` and `${id}-error`. Touch targets are at least 48px.
 */

export const controlClass = cn(
  "w-full rounded-[3px] border border-navy-950/20 bg-white px-4 text-base text-navy-950",
  "transition-colors outline-none placeholder:text-stone-400",
  "hover:border-navy-950/40 focus-visible:border-navy-700 focus-visible:ring-3 focus-visible:ring-gold-400/45",
  "aria-invalid:border-crimson-500 aria-invalid:ring-crimson-500/15",
);

const labelClass = "block text-[0.95rem] font-semibold text-navy-950";
const hintClass = "mt-1 block text-sm leading-relaxed text-stone-500";

/** aria-describedby for a control: its hint and its error, when present. */
export function describedBy(id: string, hint?: ReactNode, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} className="mt-2 flex gap-1.5 text-sm leading-snug font-medium text-crimson-600">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

/** The leading space is real text, so screen readers hear "Email address, optional" rather than one run-on word. */
function OptionalTag() {
  return (
    <>
      {" "}
      <span className="font-normal text-stone-500">(optional)</span>
    </>
  );
}

interface FieldBaseProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
}

function FieldLabel({ id, label, hint, optional }: Pick<FieldBaseProps, "id" | "label" | "hint" | "optional">) {
  return (
    <>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional ? <OptionalTag /> : null}
      </label>
      {hint ? (
        <span id={`${id}-hint`} className={hintClass}>
          {hint}
        </span>
      ) : null}
    </>
  );
}

type TextFieldProps = FieldBaseProps & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className">;

export function TextField({ id, label, hint, error, optional, className, ...input }: TextFieldProps) {
  return (
    <div className={className}>
      <FieldLabel id={id} label={label} hint={hint} optional={optional} />
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(controlClass, "mt-2 h-12")}
        {...input}
      />
      <FieldError id={id} message={error} />
    </div>
  );
}

type TextAreaFieldProps = FieldBaseProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className">;

export function TextAreaField({ id, label, hint, error, optional, className, ...textarea }: TextAreaFieldProps) {
  return (
    <div className={className}>
      <FieldLabel id={id} label={label} hint={hint} optional={optional} />
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(controlClass, "mt-2 min-h-32 resize-y py-3 leading-relaxed")}
        {...textarea}
      />
      <FieldError id={id} message={error} />
    </div>
  );
}

type SelectFieldProps = FieldBaseProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "className" | "children"> & {
    options: readonly { value: string; label: string }[];
    /** First, empty option: "Choose…" for required selects, "Prefer not to say" for optional ones. */
    placeholder: string;
  };

export function SelectField({ id, label, hint, error, optional, className, options, placeholder, ...select }: SelectFieldProps) {
  return (
    <div className={className}>
      <FieldLabel id={id} label={label} hint={hint} optional={optional} />
      <div className="relative mt-2">
        <select
          // React applies a select's defaultValue only when it mounts, and resets the form to
          // it after an action. Keying on it remounts the select when the server sends back an
          // answer, so the reply keeps the choice instead of falling back to the placeholder.
          key={String(select.defaultValue ?? "")}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(controlClass, "h-12 cursor-pointer appearance-none pr-11")}
          {...select}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-navy-700" />
      </div>
      <FieldError id={id} message={error} />
    </div>
  );
}

const radioClass = cn(
  "mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-navy-950/30 bg-white transition-[border]",
  "checked:border-[6px] checked:border-navy-900",
  "outline-none",
);

export interface ChoiceOption {
  value: string;
  label: string;
  hint?: string;
}

/** A card around one radio or checkbox: the whole card is the click target. */
function choiceCardClass(error?: string) {
  return cn(
    "flex min-h-14 cursor-pointer gap-3 rounded-[4px] border border-navy-950/15 bg-white px-4 py-3.5 transition-colors",
    "hover:border-navy-950/35 has-checked:border-navy-900 has-checked:bg-navy-950/[0.03] has-checked:shadow-[inset_0_0_0_1px_var(--color-navy-900)]",
    "has-focus-visible:ring-3 has-focus-visible:ring-gold-400/45",
    error && "border-crimson-500/60",
  );
}

function ChoiceText({ option }: { option: ChoiceOption }) {
  return (
    <span className="leading-snug">
      <span className="block font-semibold text-navy-950">{option.label}</span>
      {option.hint ? <span className="mt-0.5 block text-sm text-stone-500">{option.hint}</span> : null}
    </span>
  );
}

interface ChoiceCardsProps {
  /** Group id: the legend, hint and error hang off it; each radio is `${id}-${value}`. */
  id: string;
  name: string;
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  options: readonly ChoiceOption[];
  defaultValue?: string;
  columns?: 1 | 2;
  className?: string;
}

/** A radio group drawn as cards; the whole card is the click target. */
export function ChoiceCards({ id, name, legend, hint, error, options, defaultValue, columns = 2, className }: ChoiceCardsProps) {
  return (
    <fieldset
      id={id}
      role="radiogroup"
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hint, error)}
      className={className}
    >
      <legend className={labelClass}>{legend}</legend>
      {hint ? (
        <span id={`${id}-hint`} className={hintClass}>
          {hint}
        </span>
      ) : null}
      <div className={cn("mt-3 grid gap-3", columns === 2 && "sm:grid-cols-2")}>
        {options.map((option) => {
          const optionId = `${id}-${option.value}`;
          return (
            <label key={option.value} htmlFor={optionId} className={choiceCardClass(error)}>
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                defaultChecked={defaultValue === option.value}
                className={cn(radioClass, error && "border-crimson-500 checked:border-navy-900")}
              />
              <ChoiceText option={option} />
            </label>
          );
        })}
      </div>
      <FieldError id={id} message={error} />
    </fieldset>
  );
}

const checkboxClass = cn(
  "mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[3px] border-2 border-navy-950/35 bg-white transition-colors",
  "checked:border-navy-900 checked:bg-navy-900 checked:bg-center checked:bg-no-repeat",
  "checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23fdfbf6%22%20stroke-width%3D%222.5%22%3E%3Cpath%20d%3D%22M3.5%208.5l3%203%206-7%22/%3E%3C/svg%3E')]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 aria-invalid:border-crimson-500",
);

interface CheckboxCardsProps {
  /** Group id: the legend, hint and error hang off it; each checkbox is `${id}-${value}`. */
  id: string;
  name: string;
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  options: readonly ChoiceOption[];
  defaultValues?: readonly string[];
  columns?: 1 | 2;
  className?: string;
}

/** A group of checkboxes drawn as cards, for questions that take several answers. */
export function CheckboxCards({ id, name, legend, hint, error, options, defaultValues, columns = 2, className }: CheckboxCardsProps) {
  return (
    <fieldset id={id} aria-describedby={describedBy(id, hint, error)} className={className}>
      <legend className={labelClass}>{legend}</legend>
      {hint ? (
        <span id={`${id}-hint`} className={hintClass}>
          {hint}
        </span>
      ) : null}
      <div className={cn("mt-3 grid gap-3", columns === 2 && "sm:grid-cols-2")}>
        {options.map((option) => {
          const optionId = `${id}-${option.value}`;
          return (
            <label key={option.value} htmlFor={optionId} className={choiceCardClass(error)}>
              <input
                id={optionId}
                type="checkbox"
                name={name}
                value={option.value}
                defaultChecked={defaultValues?.includes(option.value)}
                aria-invalid={error ? true : undefined}
                className={checkboxClass}
              />
              <ChoiceText option={option} />
            </label>
          );
        })}
      </div>
      <FieldError id={id} message={error} />
    </fieldset>
  );
}

interface CheckboxFieldProps {
  id: string;
  name: string;
  label: ReactNode;
  error?: string;
  defaultChecked?: boolean;
  className?: string;
}

/** A consent or confirmation checkbox with a full-sentence label. */
export function CheckboxField({ id, name, label, error, defaultChecked, className }: CheckboxFieldProps) {
  return (
    <div className={className}>
      <div className="flex gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={checkboxClass}
        />
        <label htmlFor={id} className="cursor-pointer text-[0.95rem] leading-relaxed text-charcoal-900">
          {label}
        </label>
      </div>
      <div className="pl-8">
        <FieldError id={id} message={error} />
      </div>
    </div>
  );
}
