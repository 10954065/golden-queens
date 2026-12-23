"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { ErrorSummary } from "@/components/forms/error-summary";
import { CheckboxCards, ChoiceCards, TextAreaField, TextField } from "@/components/forms/form-controls";
import { FormSection } from "@/components/forms/form-section";
import { SpamGuardFields } from "@/components/forms/spam-guard-fields";
import { useCheckedForm } from "@/components/forms/use-checked-form";
import { Button } from "@/components/ui/button";
import { submitPartnershipEnquiry } from "../actions";
import { initialPartnershipState, PARTNERSHIP_FORM_MESSAGES } from "../form-state";
import { PARTNER_TYPES, PARTNERSHIP_INTERESTS } from "../options";
import {
  ENQUIRY_LIMITS,
  PARTNERSHIP_FIELDS,
  parsePartnershipEnquiry,
  readPartnershipForm,
  type PartnershipField,
} from "../schema";
import { EnquiryReceived } from "./enquiry-received";

const ID_PREFIX = "partner";

/** Ids of the form's controls; the error summary links to these (a group's first option). */
export function partnershipFieldId(field: PartnershipField): string {
  if (field === "partnerType") return `${ID_PREFIX}-partnerType-${PARTNER_TYPES[0].value}`;
  if (field === "interests") return `${ID_PREFIX}-interests-${PARTNERSHIP_INTERESTS[0].value}`;
  return `${ID_PREFIX}-${field}`;
}

const id = (field: PartnershipField) => `${ID_PREFIX}-${field}`;

function checkPartnership(formData: FormData) {
  const result = parsePartnershipEnquiry(readPartnershipForm(formData));
  return result.success ? null : result.fieldErrors;
}

const linkClass = "font-semibold text-navy-900 underline underline-offset-4 hover:text-crimson-700";
// An individual names no organisation: CSS `:has()` hides those questions before JavaScript
// loads, and the server ignores anything left in them. Written out in full for Tailwind.
const hiddenForIndividual = "group-has-[#partner-partnerType-individual:checked]/partner:hidden";

interface PartnershipFormBodyProps {
  /** True for a second or later enquiry, so focus starts at the first question. */
  focusOnMount: boolean;
  onSendAnother: () => void;
}

function PartnershipFormBody({ focusOnMount, onSendAnother }: PartnershipFormBodyProps) {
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
    action: submitPartnershipEnquiry,
    initialState: initialPartnershipState,
    fields: PARTNERSHIP_FIELDS,
    fieldId: partnershipFieldId,
    check: checkPartnership,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.values ?? {};

  // "Send another enquiry" removes the button that had focus; carry it to the new form.
  useEffect(() => {
    if (focusOnMount) formRef.current?.querySelector<HTMLInputElement>('input[name="partnerType"]')?.focus();
  }, [focusOnMount]);

  if (state.status === "success" && state.reference) {
    return (
      <EnquiryReceived
        ref={receivedRef}
        id={ID_PREFIX}
        title="Enquiry received"
        referenceLabel="Enquiry reference"
        reference={state.reference}
        nextSteps={[
          "The club reads every partnership enquiry and replies to the email address you gave.",
          "We will also try to email you the reference, so keep a note of it here as well.",
        ]}
        sendAnotherLabel="Send another enquiry"
        onSendAnother={onSendAnother}
      >
        <Button asChild variant="outline" size="lg">
          <Link href="/club">
            About the club <ArrowRight aria-hidden />
          </Link>
        </Button>
      </EnquiryReceived>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Partnership enquiry"
      className="group/partner relative rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card sm:p-10"
    >
      <SpamGuardFields />

      {hasProblems ? (
        <div className="mb-10">
          <ErrorSummary
            ref={summaryRef}
            id="partnership-errors"
            title={serverMessage ?? PARTNERSHIP_FORM_MESSAGES.invalid}
            errors={summaryErrors}
          />
        </div>
      ) : null}

      <div className="space-y-10">
        <FormSection idPrefix={ID_PREFIX} step={1} title="Who is the enquiry from?">
          <ChoiceCards
            id={id("partnerType")}
            name="partnerType"
            legend="Choose one"
            options={PARTNER_TYPES}
            defaultValue={values.partnerType}
            error={fieldErrors.partnerType}
          />
          <TextField
            id={id("organisation")}
            name="organisation"
            label="Organisation name"
            hint="The business, institution or group you represent."
            autoComplete="organization"
            maxLength={ENQUIRY_LIMITS.organisation}
            defaultValue={values.organisation}
            error={fieldErrors.organisation}
            className={hiddenForIndividual}
          />
          <TextField
            id={id("website")}
            name="website"
            label="Website"
            optional
            hint="So we can learn a little about you before we reply."
            autoComplete="url"
            inputMode="url"
            maxLength={ENQUIRY_LIMITS.url}
            defaultValue={values.website}
            error={fieldErrors.website}
          />
        </FormSection>

        <FormSection idPrefix={ID_PREFIX} step={2} title="Your details">
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={id("contactName")}
              name="contactName"
              label="Your name"
              autoComplete="name"
              maxLength={ENQUIRY_LIMITS.name}
              defaultValue={values.contactName}
              error={fieldErrors.contactName}
            />
            <TextField
              id={id("roleTitle")}
              name="roleTitle"
              label="Your role"
              optional
              hint="For example, Marketing Manager or Head Teacher."
              autoComplete="organization-title"
              maxLength={ENQUIRY_LIMITS.line}
              defaultValue={values.roleTitle}
              error={fieldErrors.roleTitle}
              className={hiddenForIndividual}
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={id("email")}
              name="email"
              type="email"
              label="Email address"
              hint="We reply by email."
              autoComplete="email"
              inputMode="email"
              maxLength={ENQUIRY_LIMITS.email}
              defaultValue={values.email}
              error={fieldErrors.email}
            />
            <TextField
              id={id("phone")}
              name="phone"
              type="tel"
              label="Phone number"
              optional
              hint="If you would prefer a call."
              autoComplete="tel"
              inputMode="tel"
              maxLength={ENQUIRY_LIMITS.phone}
              defaultValue={values.phone}
              error={fieldErrors.phone}
            />
          </div>
        </FormSection>

        <FormSection idPrefix={ID_PREFIX} step={3} title="Working together">
          <CheckboxCards
            id={id("interests")}
            name="interests"
            legend="How would you like to work with the club?"
            hint="Choose as many as apply."
            options={PARTNERSHIP_INTERESTS}
            defaultValues={values.interests}
            error={fieldErrors.interests}
          />
          <TextAreaField
            id={id("message")}
            name="message"
            label="What do you have in mind?"
            hint="A few lines about your idea, and anything the club should know about you or your organisation."
            rows={7}
            maxLength={ENQUIRY_LIMITS.message}
            defaultValue={values.message}
            error={fieldErrors.message}
          />
        </FormSection>
      </div>

      <div className="mt-10 flex flex-col gap-5 border-t border-navy-950/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-stone-600">
          We use these details only to discuss a possible partnership.{" "}
          <a href="#privacy-notice" className={linkClass}>
            How we use your information
          </a>
        </p>
        <Button type="submit" variant="gold" size="xl" disabled={isPending} className="shrink-0">
          {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
          {isPending ? "Sending enquiry…" : "Send enquiry"}
        </Button>
      </div>
    </form>
  );
}

/**
 * The partnership enquiry form. Works without JavaScript (the browser posts
 * to the server action); with it, mistakes show without a round trip and
 * focus moves to the summary of what to fix, or to the confirmation.
 */
export function PartnershipForm() {
  // A new key gives a fresh form, and a fresh action state, for the next enquiry.
  const [round, setRound] = useState(0);
  return (
    <PartnershipFormBody
      key={round}
      focusOnMount={round > 0}
      onSendAnother={() => setRound((current) => current + 1)}
    />
  );
}
