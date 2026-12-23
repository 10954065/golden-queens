"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import type { SummaryError } from "./error-summary";

/** The part of a public form's action state this hook reads. */
export interface CheckedFormState<Field extends string> {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  reference?: string;
}

interface UseCheckedFormOptions<State, Field extends string> {
  action: (state: Awaited<State>, formData: FormData) => State | Promise<State>;
  initialState: Awaited<State>;
  /** The form's fields in page order: the order the error summary lists them. */
  fields: readonly Field[];
  /** The id of the control each field's error links to. */
  fieldId: (field: Field) => string;
  /** The same rules the server applies; null when the submission is valid. */
  check: (formData: FormData) => Partial<Record<Field, string>> | null;
}

/** Browser-side check result, tied to the server state it was made against. */
interface ClientCheck<State, Field extends string> {
  basis: State;
  errors: Partial<Record<Field, string>>;
}

const NO_ERRORS: Partial<Record<string, string>> = Object.freeze({});

/**
 * Shared behaviour of the public forms (applications, contact messages,
 * partnership enquiries). The form posts to its server action, so it works
 * without JavaScript; with it, mistakes show without a round trip, and focus
 * moves to the summary of what to fix, or to the confirmation.
 */
export function useCheckedForm<State extends CheckedFormState<Field>, Field extends string>({
  action,
  initialState,
  fields,
  fieldId,
  check,
}: UseCheckedFormOptions<State, Field>) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [clientCheck, setClientCheck] = useState<ClientCheck<Awaited<State>, Field> | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const receivedRef = useRef<HTMLDivElement>(null);

  // A browser-side check stands in for the reply it was made against, so a corrected
  // form never flashes the old errors while it is being sent; the next reply replaces it.
  const localErrors = clientCheck?.basis === state ? clientCheck.errors : null;
  const fieldErrors: Partial<Record<Field, string>> = localErrors ?? state.fieldErrors ?? NO_ERRORS;
  const summaryErrors: SummaryError[] = fields.flatMap((field) => {
    const message = fieldErrors[field];
    return message ? [{ targetId: fieldId(field), message }] : [];
  });
  const serverMessage =
    localErrors === null && state.status === "error" && summaryErrors.length === 0 ? state.message : undefined;

  useEffect(() => {
    if (state.status === "success") receivedRef.current?.focus();
  }, [state]);

  // Runs for every new server reply too, so the same message twice still moves focus.
  useEffect(() => {
    if (fieldErrors !== NO_ERRORS || serverMessage) summaryRef.current?.focus();
  }, [state, fieldErrors, serverMessage]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors = check(new FormData(event.currentTarget));
    if (errors === null) {
      setClientCheck({ basis: state, errors: NO_ERRORS });
      return;
    }
    event.preventDefault();
    setClientCheck({ basis: state, errors });
  }

  return {
    state,
    formAction,
    isPending,
    fieldErrors,
    summaryErrors,
    /** A problem not tied to one field (too many submissions, a server failure). */
    serverMessage,
    hasProblems: summaryErrors.length > 0 || serverMessage !== undefined,
    handleSubmit,
    summaryRef,
    receivedRef,
  };
}
