"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { cn } from "cn";
import { Check, LoaderCircle } from "lucide-react";
import { SpamGuardFields } from "@/components/forms/spam-guard-fields";
import { Button } from "@/components/ui/button";
import { subscribeToNewsletter } from "../actions";
import { initialSignupState } from "../form-state";

const inputClass = cn(
  "h-12 w-full rounded-[3px] border border-white/20 bg-white/[0.04] px-4 text-base text-ivory-50",
  "placeholder:text-navy-300 transition-colors outline-none",
  "hover:border-white/35 focus-visible:border-gold-300 focus-visible:ring-3 focus-visible:ring-gold-300/30",
  "aria-invalid:border-crimson-300 aria-invalid:ring-crimson-300/25",
);

const labelClass = "eyebrow mb-2 block text-[0.65rem] text-navy-200";
const errorClass = "mt-2 text-xs text-crimson-200";

const checkboxClass = cn(
  "mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[3px] border border-white/30 bg-white/[0.04] transition-colors",
  "checked:border-gold-400 checked:bg-gold-400 checked:bg-center checked:bg-no-repeat",
  "checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23040a1c%22%20stroke-width%3D%222.5%22%3E%3Cpath%20d%3D%22M3.5%208.5l3%203%206-7%22/%3E%3C/svg%3E')]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 aria-invalid:border-crimson-300",
);

/**
 * Footer newsletter sign-up (double opt-in). Works without JavaScript; with
 * it, errors appear inline and focus moves to the first field to fix.
 */
export function NewsletterSignup() {
  const [state, formAction, isPending] = useActionState(subscribeToNewsletter, initialSignupState);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const errors = state.fieldErrors ?? {};
  const formMessage = state.status === "error" && !state.fieldErrors ? state.message : null;

  useEffect(() => {
    if (state.status === "success") {
      successRef.current?.focus();
    } else if (state.status === "error") {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }
  }, [state]);

  return (
    <section id="newsletter" aria-labelledby={`${id}-heading`} className="scroll-mt-28">
      <p className="eyebrow text-gold-300">Club newsletter</p>
      <h2 id={`${id}-heading`} className="mt-3 font-display text-2xl font-bold tracking-tight uppercase">
        News from the club
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-navy-200">
        Club news, announcements and stories from our development programme. No spam, and you can unsubscribe at any
        time.
      </p>

      {state.status === "success" ? (
        <p
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="mt-6 flex gap-3 rounded-[3px] border border-gold-400/40 bg-gold-400/[0.07] p-4 text-sm leading-relaxed text-ivory-50 outline-none"
        >
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-300" />
          {state.message}
        </p>
      ) : (
        <form ref={formRef} action={formAction} noValidate className="relative mt-6 space-y-4">
          <SpamGuardFields />
          <div className="grid gap-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <label htmlFor={`${id}-first`} className={labelClass}>
                First name <span className="tracking-normal normal-case">(optional)</span>
              </label>
              <input
                id={`${id}-first`}
                name="firstName"
                type="text"
                autoComplete="given-name"
                maxLength={80}
                defaultValue={state.values?.firstName}
                aria-invalid={errors.firstName ? true : undefined}
                aria-describedby={errors.firstName ? `${id}-first-error` : undefined}
                className={inputClass}
              />
              {errors.firstName ? (
                <p id={`${id}-first-error`} className={errorClass}>
                  {errors.firstName}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={labelClass}>
                Email address
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                maxLength={254}
                defaultValue={state.values?.email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                className={inputClass}
              />
              {errors.email ? (
                <p id={`${id}-email-error`} className={errorClass}>
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <div className="flex gap-3">
              <input
                id={`${id}-consent`}
                name="consent"
                type="checkbox"
                required
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
                className={checkboxClass}
              />
              <label htmlFor={`${id}-consent`} className="cursor-pointer text-sm leading-relaxed text-ivory-50/85">
                Yes, I would like to receive news from Golden Queens SC by email. I can unsubscribe at any time.
                See our{" "}
                <Link href="/privacy" className="text-gold-300 underline underline-offset-4 hover:text-gold-200">
                  privacy policy
                </Link>
                .
              </label>
            </div>
            {errors.consent ? (
              <p id={`${id}-consent-error`} className={cn(errorClass, "pl-8")}>
                {errors.consent}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" variant="gold" size="lg" disabled={isPending} className="sm:min-w-44">
              {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
              {isPending ? "Subscribing…" : "Subscribe"}
            </Button>
            <p role="status" aria-live="polite" className="text-sm text-crimson-200">
              {formMessage}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
