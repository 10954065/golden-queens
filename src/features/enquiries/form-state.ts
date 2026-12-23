import type { ContactFieldErrors, ContactFormValues, PartnershipFieldErrors, PartnershipFormValues } from "./schema";

/** State shared by an enquiry server action and its form. */
export interface EnquiryFormState<Errors, Values> {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Errors;
  /** Echoed back on error so React's post-action form reset keeps every answer. */
  values?: Values;
  /** The reference, on success. */
  reference?: string;
}

export type ContactFormState = EnquiryFormState<ContactFieldErrors, ContactFormValues>;
export type PartnershipFormState = EnquiryFormState<PartnershipFieldErrors, PartnershipFormValues>;

export const initialContactState: ContactFormState = { status: "idle" };
export const initialPartnershipState: PartnershipFormState = { status: "idle" };

export interface EnquiryMessages {
  invalid: string;
  rateLimited: string;
  tooFast: string;
  unavailable: string;
  failed: string;
}

export const CONTACT_FORM_MESSAGES: EnquiryMessages = {
  invalid: "Some answers need checking before the message can be sent.",
  rateLimited: "Too many messages have been sent in a short time. Please wait a while and try again.",
  tooFast: "The form was sent too quickly to be received. Please check your message and send it again.",
  unavailable: "Messages cannot be received at the moment. Please try again later.",
  failed: "Something went wrong on our side and the message was not saved. Please try again in a moment.",
};

export const PARTNERSHIP_FORM_MESSAGES: EnquiryMessages = {
  invalid: "Some answers need checking before the enquiry can be sent.",
  rateLimited: "Too many enquiries have been sent in a short time. Please wait a while and try again.",
  tooFast: "The form was sent too quickly to be received. Please check your answers and send it again.",
  unavailable: "Enquiries cannot be received at the moment. Please try again later.",
  failed: "Something went wrong on our side and the enquiry was not saved. Please try again in a moment.",
};
