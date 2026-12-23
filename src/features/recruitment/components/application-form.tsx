"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { ErrorSummary } from "@/components/forms/error-summary";
import { SpamGuardFields } from "@/components/forms/spam-guard-fields";
import { useCheckedForm } from "@/components/forms/use-checked-form";
import { Button } from "@/components/ui/button";
import { submitApplication } from "../actions";
import { APPLICATION_MESSAGES, initialApplicationState } from "../form-state";
import { APPLICATION_FIELDS, parseApplication, readApplicationForm } from "../schema";
import { ApplicationFields, fieldId } from "./application-fields";
import { ApplicationReceived } from "./application-received";

function checkApplication(formData: FormData) {
  const result = parseApplication(readApplicationForm(formData), new Date());
  return result.success ? null : result.fieldErrors;
}

interface ApplicationFormBodyProps {
  /** True for a second or later application, so focus starts at the first question. */
  focusOnMount: boolean;
  onApplyAgain: () => void;
}

function ApplicationFormBody({ focusOnMount, onApplyAgain }: ApplicationFormBodyProps) {
  // Destructured, so the React Compiler sees the refs apart from the values read during render.
  const {
    state,
    formAction,
    isPending,
    fieldErrors,
    summaryErrors,
    serverMessage,
    hasProblems,
    handleSubmit,
    summaryRef,
    receivedRef,
  } = useCheckedForm({
    action: submitApplication,
    initialState: initialApplicationState,
    fields: APPLICATION_FIELDS,
    fieldId,
    check: checkApplication,
  });
  const formRef = useRef<HTMLFormElement>(null);

  // "Apply for another player" removes the button that had focus; carry it to the new form.
  useEffect(() => {
    if (focusOnMount) formRef.current?.querySelector<HTMLInputElement>('input[name="completedBy"]')?.focus();
  }, [focusOnMount]);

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

      {hasProblems ? (
        <div className="mb-10">
          <ErrorSummary
            ref={summaryRef}
            id="application-errors"
            title={serverMessage ?? APPLICATION_MESSAGES.invalid}
            errors={summaryErrors}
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
