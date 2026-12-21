"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { ErrorSummary, type SummaryError } from "@/components/forms/error-summary";
import { SpamGuardFields } from "@/components/forms/spam-guard-fields";
import { Button } from "@/components/ui/button";
import { submitApplication } from "../actions";
import { APPLICATION_MESSAGES, initialApplicationState, type ApplicationFormState } from "../form-state";
import { APPLICATION_FIELDS, parseApplication, readApplicationForm, type ApplicationFieldErrors } from "../schema";
import { ApplicationFields, fieldId } from "./application-fields";
import { ApplicationReceived } from "./application-received";

const NO_ERRORS: ApplicationFieldErrors = {};

function summaryErrors(errors: ApplicationFieldErrors): SummaryError[] {
  return APPLICATION_FIELDS.flatMap((field) => {
    const message = errors[field];
    return message ? [{ targetId: fieldId(field), message }] : [];
  });
}

/** Browser-side check result, tied to the server state it was made against. */
interface ClientCheck {
  basis: ApplicationFormState;
  errors: ApplicationFieldErrors;
}

interface ApplicationFormBodyProps {
  /** True for a second or later application, so focus starts at the first question. */
  focusOnMount: boolean;
  onApplyAgain: () => void;
}

function ApplicationFormBody({ focusOnMount, onApplyAgain }: ApplicationFormBodyProps) {
  const [state, formAction, isPending] = useActionState(submitApplication, initialApplicationState);
  const [clientCheck, setClientCheck] = useState<ClientCheck | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const receivedRef = useRef<HTMLDivElement>(null);

  // A browser-side check stands in for the reply it was made against, so a corrected
  // form never flashes the old errors while it is being sent; the next reply replaces it.
  const localErrors = clientCheck?.basis === state ? clientCheck.errors : null;
  const fieldErrors = localErrors ?? state.fieldErrors ?? NO_ERRORS;
  const errors = summaryErrors(fieldErrors);
  const serverMessage =
    localErrors === null && state.status === "error" && errors.length === 0 ? state.message : undefined;

  useEffect(() => {
    if (state.status === "success") receivedRef.current?.focus();
  }, [state]);

  // "Apply for another player" removes the button that had focus; carry it to the new form.
  useEffect(() => {
    if (focusOnMount) formRef.current?.querySelector<HTMLInputElement>('input[name="completedBy"]')?.focus();
  }, [focusOnMount]);

  // Runs for every new server reply too, so the same message twice still moves focus.
  useEffect(() => {
    if (fieldErrors !== NO_ERRORS || serverMessage) summaryRef.current?.focus();
  }, [state, fieldErrors, serverMessage]);

  // The same rules the server applies, so most mistakes are caught without a round trip.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const result = parseApplication(readApplicationForm(new FormData(event.currentTarget)), new Date());
    if (result.success) {
      setClientCheck({ basis: state, errors: NO_ERRORS });
      return;
    }
    event.preventDefault();
    setClientCheck({ basis: state, errors: result.fieldErrors });
  }

  if (state.status === "success" && state.reference) {
    return <ApplicationReceived ref={receivedRef} reference={state.reference} onApplyAgain={onApplyAgain} />;
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Player application"
      className="group/apply relative rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card sm:p-10"
    >
      <SpamGuardFields />

      {errors.length > 0 || serverMessage ? (
        <div className="mb-10">
          <ErrorSummary
            ref={summaryRef}
            id="application-errors"
            title={serverMessage ?? APPLICATION_MESSAGES.invalid}
            errors={errors}
          />
        </div>
      ) : null}

      <ApplicationFields errors={fieldErrors} values={state.values ?? {}} />

      <div className="mt-10 flex flex-col gap-5 border-t border-navy-950/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-stone-600">
          Submitting an application does not guarantee selection. We read every one.
        </p>
        <Button type="submit" variant="gold" size="xl" disabled={isPending} className="shrink-0">
          {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
          {isPending ? "Sending application…" : "Send application"}
        </Button>
      </div>
    </form>
  );
}

/**
 * The player application. Works without JavaScript (the browser posts to the
 * server action); with it, mistakes show without a round trip and focus moves
 * to the summary of what to fix, or to the confirmation.
 */
export function ApplicationForm() {
  // A new key gives a fresh form, and a fresh action state, for the next application.
  const [round, setRound] = useState(0);
  return (
    <ApplicationFormBody
      key={round}
      focusOnMount={round > 0}
      onApplyAgain={() => setRound((current) => current + 1)}
    />
  );
}
