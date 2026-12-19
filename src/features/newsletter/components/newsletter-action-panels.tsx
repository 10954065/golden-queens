"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { confirmNewsletterSubscription, unsubscribeFromNewsletter } from "../actions";
import {
  initialConfirmState,
  initialUnsubscribeState,
  type ConfirmFormState,
  type UnsubscribeFormState,
} from "../form-state";

/**
 * Confirm / unsubscribe pages ask for an explicit button press rather than
 * acting on page load, so email link scanners cannot confirm or unsubscribe
 * anyone by merely fetching the URL.
 */

type Outcome = { tone: "success" | "warning"; title: string; body: ReactNode };

/**
 * Replaces the form after submission. The submit button that had focus is gone,
 * so focus moves to the outcome heading: keyboard users keep their place and
 * screen readers announce the result (a live region inserted with its content
 * already present is often not announced).
 */
function OutcomePanel({ outcome }: { outcome: Outcome }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const Icon = outcome.tone === "success" ? CircleCheck : CircleAlert;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-start gap-5">
      <Icon
        aria-hidden
        className={outcome.tone === "success" ? "size-10 text-gold-600" : "size-10 text-crimson-500"}
        strokeWidth={1.5}
      />
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-display-sm font-extrabold uppercase">
        {outcome.title}
      </h2>
      <div className="max-w-xl text-lead text-muted-foreground">{outcome.body}</div>
      <Button asChild variant="navy" size="lg" className="mt-2">
        <Link href="/">Back to the homepage</Link>
      </Button>
    </div>
  );
}

const SIGN_UP_AGAIN = "You can sign up again from the newsletter form at the bottom of any page.";

const confirmOutcomes: Record<Exclude<ConfirmFormState["status"], "idle">, Outcome> = {
  confirmed: {
    tone: "success",
    title: "You're subscribed",
    body: "Thank you for following Golden Queens SC. Club news will arrive in your inbox as the club grows. Stronger! Together!",
  },
  expired: { tone: "warning", title: "This link has expired", body: `Confirmation links last 48 hours. ${SIGN_UP_AGAIN}` },
  invalid: {
    tone: "warning",
    title: "This link is not valid",
    body: `It may already have been used — if you confirmed earlier, you are all set. If not, you can sign up again from the newsletter form at the bottom of any page.`,
  },
  rate_limited: { tone: "warning", title: "Please wait a moment", body: "Too many attempts. Please try again later." },
  unavailable: {
    tone: "warning",
    title: "Not available right now",
    body: "We could not confirm your subscription at the moment. Please try the link again later.",
  },
};

export function ConfirmSubscriptionPanel({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(confirmNewsletterSubscription, initialConfirmState);
  if (state.status !== "idle") return <OutcomePanel outcome={confirmOutcomes[state.status]} />;

  return (
    <form action={formAction} className="flex flex-col items-start gap-6">
      <p className="max-w-xl text-lead text-muted-foreground">
        Press the button below to confirm that you would like to receive news from Golden Queens Sporting Club
        by email.
      </p>
      <input type="hidden" name="token" value={token} />
      <Button type="submit" variant="gold" size="xl" disabled={isPending}>
        {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        {isPending ? "Confirming…" : "Confirm my subscription"}
      </Button>
    </form>
  );
}

const unsubscribeOutcomes: Record<Exclude<UnsubscribeFormState["status"], "idle">, Outcome> = {
  unsubscribed: {
    tone: "success",
    title: "You have been unsubscribed",
    body: `You will not receive any more newsletter emails from us. ${SIGN_UP_AGAIN}`,
  },
  invalid: {
    tone: "warning",
    title: "This link is not valid",
    body: "Please use the unsubscribe link from your most recent Golden Queens SC email, or contact the club.",
  },
  unavailable: {
    tone: "warning",
    title: "Not available right now",
    body: "We could not process your request at the moment. Please try the link again later.",
  },
};

export function UnsubscribePanel({ id, signature }: { id: string; signature: string }) {
  const [state, formAction, isPending] = useActionState(unsubscribeFromNewsletter, initialUnsubscribeState);
  if (state.status !== "idle") return <OutcomePanel outcome={unsubscribeOutcomes[state.status]} />;

  return (
    <form action={formAction} className="flex flex-col items-start gap-6">
      <p className="max-w-xl text-lead text-muted-foreground">
        Press the button below to stop receiving the Golden Queens SC newsletter. You can sign up again at any
        time.
      </p>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="sig" value={signature} />
      <Button type="submit" variant="navy" size="xl" disabled={isPending}>
        {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        {isPending ? "Unsubscribing…" : "Unsubscribe"}
      </Button>
    </form>
  );
}
