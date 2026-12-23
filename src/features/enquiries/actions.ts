"use server";

import { describeDbError } from "@/db/errors";
import { resolveFormDeps } from "@/lib/forms/server-deps";
import { inspectSubmission } from "@/lib/security/form-guard";
import {
  CONTACT_FORM_MESSAGES,
  PARTNERSHIP_FORM_MESSAGES,
  type ContactFormState,
  type EnquiryFormState,
  type EnquiryMessages,
  type PartnershipFormState,
} from "./form-state";
import { processContactMessage, processPartnershipEnquiry, type EnquiryDeps, type EnquiryResult } from "./handlers";
import { createContactReference, createPartnershipReference } from "./reference";
import {
  parseContactMessage,
  parsePartnershipEnquiry,
  readContactForm,
  readPartnershipForm,
  type Parsed,
} from "./schema";

interface ReceiveSteps<Values, Input, Field extends string> {
  scope: "contact" | "partnership";
  messages: EnquiryMessages;
  createReference: () => string;
  read: (formData: FormData) => Values;
  parse: (values: Values) => Parsed<Input, Field>;
  process: (deps: EnquiryDeps, input: Input) => Promise<EnquiryResult>;
}

/**
 * Receives one submission. Validation runs again here whatever the browser
 * checked, and the reply carries only the reference: nothing stored is ever
 * read back to the page.
 */
async function receive<Values, Input, Field extends string>(
  steps: ReceiveSteps<Values, Input, Field>,
  formData: FormData,
): Promise<EnquiryFormState<Partial<Record<Field, string>>, Values>> {
  // A filled honeypot is a bot: it sees an ordinary success and nothing is stored.
  const verdict = inspectSubmission(formData);
  if (verdict.suspected && verdict.reason === "honeypot") {
    return { status: "success", reference: steps.createReference() };
  }

  const values = steps.read(formData);
  // Too fast is usually a bot too, but could be autofill: a real message must never be
  // dropped silently, so ask for it again instead.
  if (verdict.suspected) return { status: "error", message: steps.messages.tooFast, values };
  const parsed = steps.parse(values);
  if (!parsed.success) {
    return { status: "error", message: steps.messages.invalid, fieldErrors: parsed.fieldErrors, values };
  }

  try {
    const deps = await resolveFormDeps();
    if (!deps) {
      console.error(`[${steps.scope}] submissions unavailable: DATABASE_URL or AUTH_SECRET is not set`);
      return { status: "error", message: steps.messages.unavailable, values };
    }

    const result = await steps.process(deps, parsed.data);
    if (result.ok) return { status: "success", reference: result.reference };
    return { status: "error", message: steps.messages.rateLimited, values };
  } catch (error) {
    // Never log the error itself: database errors quote the submitted values.
    console.error(`[${steps.scope}] submission not saved: ${describeDbError(error)}`);
    return { status: "error", message: steps.messages.failed, values };
  }
}

/** Receives a message from the /contact form. */
export async function submitContactMessage(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  return receive(
    {
      scope: "contact",
      messages: CONTACT_FORM_MESSAGES,
      createReference: createContactReference,
      read: readContactForm,
      parse: parseContactMessage,
      process: processContactMessage,
    },
    formData,
  );
}

/** Receives an enquiry from the /partnerships form. */
export async function submitPartnershipEnquiry(
  _previous: PartnershipFormState,
  formData: FormData,
): Promise<PartnershipFormState> {
  return receive(
    {
      scope: "partnership",
      messages: PARTNERSHIP_FORM_MESSAGES,
      createReference: createPartnershipReference,
      read: readPartnershipForm,
      parse: parsePartnershipEnquiry,
      process: processPartnershipEnquiry,
    },
    formData,
  );
}
