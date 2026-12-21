import type { ApplicationFieldErrors, ApplicationFormValues } from "./schema";

/** State shared by the application server action and its form. */
export interface ApplicationFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: ApplicationFieldErrors;
  /** Echoed back on error so React's post-action form reset keeps every answer. */
  values?: ApplicationFormValues;
  /** The application reference, on success. */
  reference?: string;
}

export const initialApplicationState: ApplicationFormState = { status: "idle" };

export const APPLICATION_MESSAGES = {
  invalid: "Some answers need checking before the application can be sent.",
  rateLimited: "Too many applications have been sent in a short time. Please wait a while and try again.",
  tooFast: "The form was sent too quickly to be received. Please check your answers and send it again.",
  unavailable: "Applications cannot be received at the moment. Please try again later.",
  failed: "Something went wrong on our side and the application was not saved. Please try again in a moment.",
} as const;
