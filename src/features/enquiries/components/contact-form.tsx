"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { ErrorSummary } from "@/components/forms/error-summary";
import { SelectField, TextAreaField, TextField } from "@/components/forms/form-controls";
import { FormSection } from "@/components/forms/form-section";
import { SpamGuardFields } from "@/components/forms/spam-guard-fields";
import { useCheckedForm } from "@/components/forms/use-checked-form";
import { Button } from "@/components/ui/button";
import { submitContactMessage } from "../actions";
import { CONTACT_FORM_MESSAGES, initialContactState } from "../form-state";
import { CONTACT_TOPICS, isContactTopic, type ContactTopic } from "../options";
import { CONTACT_FIELDS, ENQUIRY_LIMITS, parseContactMessage, readContactForm, type ContactField } from "../schema";
import { EnquiryReceived } from "./enquiry-received";

const ID_PREFIX = "contact";

export function contactFieldId(field: ContactField): string {
  return `${ID_PREFIX}-${field}`;
}

function checkContact(formData: FormData) {
  const result = parseContactMessage(readContactForm(formData));
  return result.success ? null : result.fieldErrors;
}

const linkClass = "font-semibold text-navy-900 underline underline-offset-4 hover:text-crimson-700";
const noteClass =
  "hidden rounded-[3px] border-l-2 border-gold-500 bg-ivory-100 px-4 py-3 text-sm leading-relaxed text-stone-700";

/**
 * Notes for the topics that have a better route, shown once that topic is
 * chosen. CSS `:has()` reads the selected option, so this works before
 * JavaScript loads. Written out in full: Tailwind only generates classes it
 * finds as literal text.
 */
function TopicNotes() {
  return (
    <>
      <p className={`${noteClass} group-has-[#contact-topic>option[value=joining]:checked]/contact:block`}>
        To apply to play for Golden Queens, please use the{" "}
        <Link href="/join" className={linkClass}>
          player application
        </Link>
        . Questions about joining are welcome here.
      </p>
      <p className={`${noteClass} group-has-[#contact-topic>option[value=partnership]:checked]/contact:block`}>
        The{" "}
        <Link href="/partnerships#enquire" className={linkClass}>
          partnership enquiry form
        </Link>{" "}
        asks the questions the club needs to discuss a partnership properly.
      </p>
      <p className={`${noteClass} group-has-[#contact-topic>option[value=media]:checked]/contact:block`}>
        To ask for a photo or video to be removed, tell us which page it is on and describe it, so we can find it
        quickly.
      </p>
    </>
  );
}

interface ContactFormBodyProps {
  initialTopic?: ContactTopic;
  /** True for a second or later message, so focus starts at the first question. */
  focusOnMount: boolean;
  onSendAnother: () => void;
}

function ContactFormBody({ initialTopic, focusOnMount, onSendAnother }: ContactFormBodyProps) {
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
    action: submitContactMessage,
    initialState: initialContactState,
    fields: CONTACT_FIELDS,
    fieldId: contactFieldId,
    check: checkContact,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.values ?? {};

  // "Send another message" removes the button that had focus; carry it to the new form.
  useEffect(() => {
    if (focusOnMount) formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
  }, [focusOnMount]);

  if (state.status === "success" && state.reference) {
    return (
      <EnquiryReceived
        ref={receivedRef}
        id={ID_PREFIX}
        title="Message received"
        referenceLabel="Message reference"
        reference={state.reference}
        nextSteps={[
          "The club reads every message and replies to the email address you gave.",
          "We will also try to email you the reference, so keep a note of it here as well.",
        ]}
        sendAnotherLabel="Send another message"
        onSendAnother={onSendAnother}
      >
        <Button asChild variant="outline" size="lg">
          <Link href="/news">
            Latest club news <ArrowRight aria-hidden />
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
      aria-label="Contact the club"
      className="group/contact relative rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card sm:p-10"
    >
      <SpamGuardFields />

      {hasProblems ? (
        <div className="mb-10">
          <ErrorSummary
            ref={summaryRef}
            id="contact-errors"
            title={serverMessage ?? CONTACT_FORM_MESSAGES.invalid}
            errors={summaryErrors}
          />
        </div>
      ) : null}

      <div className="space-y-10">
        <FormSection idPrefix={ID_PREFIX} step={1} title="Your details">
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={contactFieldId("name")}
              name="name"
              label="Your name"
              autoComplete="name"
              maxLength={ENQUIRY_LIMITS.name}
              defaultValue={values.name}
              error={fieldErrors.name}
            />
            <TextField
              id={contactFieldId("email")}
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
          </div>
          <TextField
            id={contactFieldId("phone")}
            name="phone"
            type="tel"
            label="Phone number"
            optional
            hint="Only if you would like a call back."
            autoComplete="tel"
            inputMode="tel"
            maxLength={ENQUIRY_LIMITS.phone}
            defaultValue={values.phone}
            error={fieldErrors.phone}
            className="sm:max-w-sm"
          />
        </FormSection>

        <FormSection idPrefix={ID_PREFIX} step={2} title="Your message">
          <SelectField
            id={contactFieldId("topic")}
            name="topic"
            label="What is it about?"
            hint="For joining, partnerships, or photos and videos, a short note appears below."
            placeholder="Choose a topic"
            options={CONTACT_TOPICS}
            defaultValue={values.topic ?? initialTopic ?? ""}
            error={fieldErrors.topic}
            className="sm:max-w-md"
          />
          <TopicNotes />
          <TextField
            id={contactFieldId("subject")}
            name="subject"
            label="Subject"
            autoComplete="off"
            maxLength={ENQUIRY_LIMITS.subject}
            defaultValue={values.subject}
            error={fieldErrors.subject}
          />
          <TextAreaField
            id={contactFieldId("message")}
            name="message"
            label="Message"
            hint="Please do not include medical or other sensitive details about a player."
            rows={7}
            maxLength={ENQUIRY_LIMITS.message}
            defaultValue={values.message}
            error={fieldErrors.message}
          />
        </FormSection>
      </div>

      <div className="mt-10 flex flex-col gap-5 border-t border-navy-950/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-stone-600">
          We use your details only to reply.{" "}
          <a href="#privacy-notice" className={linkClass}>
            How we use your information
          </a>
          . Under 18? Please ask a parent or guardian to contact the club for you.
        </p>
        <Button type="submit" variant="gold" size="xl" disabled={isPending} className="shrink-0">
          {isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
          {isPending ? "Sending message…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Passes on the topic named in the link that led here (/contact?topic=media),
 * and again when a link on this page names another. Only this reads the URL,
 * in its own Suspense boundary, so the form itself is in the prerendered page
 * and nothing typed is lost when the topic arrives.
 */
function TopicFromUrl({ onTopic }: { onTopic: (topic: ContactTopic) => void }) {
  const topic = useSearchParams().get("topic");
  useEffect(() => {
    if (isContactTopic(topic)) onTopic(topic);
  }, [topic, onTopic]);
  return null;
}

/**
 * The general contact form. Works without JavaScript (the browser posts to
 * the server action); with it, mistakes show without a round trip and focus
 * moves to the summary of what to fix, or to the confirmation.
 */
export function ContactForm() {
  // A new key gives a fresh form, and a fresh action state, for the next message.
  const [round, setRound] = useState(0);
  const [linkedTopic, setLinkedTopic] = useState<ContactTopic>();
  return (
    <>
      <Suspense fallback={null}>
        <TopicFromUrl onTopic={setLinkedTopic} />
      </Suspense>
      <ContactFormBody
        key={round}
        initialTopic={linkedTopic}
        focusOnMount={round > 0}
        onSendAnother={() => {
          // The next message starts with no topic chosen.
          setLinkedTopic(undefined);
          setRound((current) => current + 1);
        }}
      />
    </>
  );
}
