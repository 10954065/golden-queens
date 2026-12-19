import type { NewsletterField } from "./schema";

/** State shared between the newsletter server actions and their forms. */

export interface SignupFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<NewsletterField, string>>;
  /** Echoed back on error so React's post-action form reset keeps the input. */
  values?: { email: string; firstName: string };
}

export const initialSignupState: SignupFormState = { status: "idle" };

export interface ConfirmFormState {
  status: "idle" | "confirmed" | "expired" | "invalid" | "rate_limited" | "unavailable";
}

export const initialConfirmState: ConfirmFormState = { status: "idle" };

export interface UnsubscribeFormState {
  status: "idle" | "unsubscribed" | "invalid" | "unavailable";
}

export const initialUnsubscribeState: UnsubscribeFormState = { status: "idle" };

export const SIGNUP_MESSAGES = {
  success:
    "Almost there — check your inbox for a confirmation link. If it has not arrived within a few minutes, look in your spam folder.",
  invalid: "Please check the highlighted fields.",
  rateLimited: "Too many attempts from this connection. Please wait a little while and try again.",
  unavailable: "Newsletter sign-up is not available at the moment. Please try again later.",
  failed: "Something went wrong on our side. Please try again in a moment.",
} as const;
