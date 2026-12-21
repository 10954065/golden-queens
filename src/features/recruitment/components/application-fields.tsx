import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ChoiceCards, CheckboxField, SelectField, TextAreaField, TextField } from "@/components/forms/form-controls";
import {
  COMPLETED_BY,
  EDUCATION_STATUSES,
  EXPERIENCE_LEVELS,
  GUARDIAN_RELATIONSHIPS,
  HOW_HEARD,
  POSITION_CHOICES,
} from "../options";
import { LIMITS, type ApplicationField, type ApplicationFieldErrors, type ApplicationFormValues } from "../schema";

/** Ids of the form's controls; the error summary links to these. */
export const FIELD_ID_PREFIX = "apply";

export function fieldId(field: ApplicationField): string {
  if (field === "completedBy") return `${FIELD_ID_PREFIX}-completedBy-${COMPLETED_BY[0].value}`;
  if (field === "experienceLevel") return `${FIELD_ID_PREFIX}-experienceLevel-${EXPERIENCE_LEVELS[0].value}`;
  return `${FIELD_ID_PREFIX}-${field}`;
}

const linkClass = "font-semibold text-navy-900 underline underline-offset-4 hover:text-crimson-700";

function FormSection({ step, title, intro, children }: { step: number; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`${FIELD_ID_PREFIX}-step-${step}`} className="border-t border-navy-950/10 pt-8 first:border-t-0 first:pt-0">
      <h3 id={`${FIELD_ID_PREFIX}-step-${step}`} className="flex items-baseline gap-3 font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase">
        <span aria-hidden className="tabular text-base text-gold-700">
          {String(step).padStart(2, "0")}
        </span>
        {title}
      </h3>
      {intro ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">{intro}</p> : null}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

interface ApplicationFieldsProps {
  errors: ApplicationFieldErrors;
  values: ApplicationFormValues;
}

/**
 * The questions of the player application. Which contact questions show
 * depends on the "who is completing this form" choice, using CSS `:has()` so
 * it works before JavaScript loads; the server ignores the hidden set.
 */
export function ApplicationFields({ errors, values }: ApplicationFieldsProps) {
  const id = (field: ApplicationField) => `${FIELD_ID_PREFIX}-${field}`;
  // Written out in full: Tailwind only generates classes it finds as literal text.
  const playerChosen = "group-has-[#apply-completedBy-player:checked]/apply:block";
  const guardianChosen = "group-has-[#apply-completedBy-guardian:checked]/apply:block";

  return (
    <div className="space-y-10">
      <FormSection step={1} title="Who is completing this form?">
        <ChoiceCards
          id={id("completedBy")}
          name="completedBy"
          legend="Choose one"
          hint="Players under 18 apply with a parent or guardian, who gives consent and is our contact."
          options={COMPLETED_BY}
          defaultValue={values.completedBy}
          error={errors.completedBy}
        />
      </FormSection>

      <FormSection step={2} title="About the player">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id={id("firstName")}
            name="firstName"
            label="First name"
            autoComplete="off"
            maxLength={LIMITS.name}
            defaultValue={values.firstName}
            error={errors.firstName}
          />
          <TextField
            id={id("lastName")}
            name="lastName"
            label="Last name"
            autoComplete="off"
            maxLength={LIMITS.name}
            defaultValue={values.lastName}
            error={errors.lastName}
          />
        </div>
        <TextField
          id={id("dateOfBirth")}
          name="dateOfBirth"
          type="date"
          label="Date of birth"
          hint="We use this to plan for the player's age and to check who needs to give consent."
          autoComplete="off"
          defaultValue={values.dateOfBirth}
          error={errors.dateOfBirth}
          className="sm:max-w-xs"
        />
        <TextField
          id={id("area")}
          name="area"
          label="Town or area where the player lives"
          hint="For example Kasoa, Madina or Tema Community 25. We do not need a full address."
          autoComplete="address-level2"
          maxLength={LIMITS.line}
          defaultValue={values.area}
          error={errors.area}
        />
        <SelectField
          id={id("educationStatus")}
          name="educationStatus"
          label="School or work"
          optional
          options={EDUCATION_STATUSES}
          placeholder="Prefer not to say"
          defaultValue={values.educationStatus}
          error={errors.educationStatus}
          className="sm:max-w-md"
        />
      </FormSection>

      <FormSection step={3} title="Football" intro="Beginners are welcome. There are no wrong answers here.">
        <ChoiceCards
          id={id("experienceLevel")}
          name="experienceLevel"
          legend="Which best describes the player's football so far?"
          options={EXPERIENCE_LEVELS}
          defaultValue={values.experienceLevel}
          error={errors.experienceLevel}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id={id("preferredPosition")}
            name="preferredPosition"
            label="Preferred position"
            optional
            options={POSITION_CHOICES}
            placeholder="Choose a position"
            defaultValue={values.preferredPosition}
            error={errors.preferredPosition}
          />
          <TextField
            id={id("currentClub")}
            name="currentClub"
            label="Current or previous club"
            optional
            maxLength={LIMITS.line}
            defaultValue={values.currentClub}
            error={errors.currentClub}
          />
        </div>
        <TextAreaField
          id={id("experience")}
          name="experience"
          label="Tell us about the player's football so far"
          optional
          hint="Teams, school football, how often she plays, or simply why she would like to join."
          maxLength={LIMITS.paragraph}
          defaultValue={values.experience}
          error={errors.experience}
        />
      </FormSection>

      <FormSection step={4} title="Contact details">
        <p className="rounded-[4px] border border-dashed border-navy-950/20 bg-ivory-100 px-4 py-3.5 text-sm text-stone-600 group-has-[[name=completedBy]:checked]/apply:hidden">
          Choose who is completing this form in step 1 to see the contact questions.
        </p>

        <div className={cn("hidden space-y-6", playerChosen)}>
          <TextField
            id={id("playerPhone")}
            name="playerPhone"
            type="tel"
            inputMode="tel"
            label="Your phone number"
            hint="We will use this to contact you about the application."
            autoComplete="tel"
            maxLength={LIMITS.phone}
            defaultValue={values.playerPhone}
            error={errors.playerPhone}
            className="sm:max-w-md"
          />
          <TextField
            id={id("playerEmail")}
            name="playerEmail"
            type="email"
            inputMode="email"
            label="Your email address"
            optional
            hint="If you give one, we will email you the application reference."
            autoComplete="email"
            maxLength={LIMITS.email}
            defaultValue={values.playerEmail}
            error={errors.playerEmail}
            className="sm:max-w-md"
          />
        </div>

        <div className={cn("hidden space-y-6", guardianChosen)}>
          <p className="text-sm leading-relaxed text-stone-600">
            We contact you, not the player, about this application, and we do not ask for a child&apos;s own phone
            number or email address.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={id("guardianName")}
              name="guardianName"
              label="Your full name"
              autoComplete="name"
              maxLength={LIMITS.name}
              defaultValue={values.guardianName}
              error={errors.guardianName}
            />
            <SelectField
              id={id("guardianRelationship")}
              name="guardianRelationship"
              label="Your relationship to the player"
              options={GUARDIAN_RELATIONSHIPS}
              placeholder="Choose one"
              defaultValue={values.guardianRelationship}
              error={errors.guardianRelationship}
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={id("guardianPhone")}
              name="guardianPhone"
              type="tel"
              inputMode="tel"
              label="Your phone number"
              autoComplete="tel"
              maxLength={LIMITS.phone}
              defaultValue={values.guardianPhone}
              error={errors.guardianPhone}
            />
            <TextField
              id={id("guardianEmail")}
              name="guardianEmail"
              type="email"
              inputMode="email"
              label="Your email address"
              optional
              hint="If you give one, we will email you the application reference."
              autoComplete="email"
              maxLength={LIMITS.email}
              defaultValue={values.guardianEmail}
              error={errors.guardianEmail}
            />
          </div>
        </div>
      </FormSection>

      <FormSection step={5} title="Anything else">
        <TextAreaField
          id={id("aboutPlayer")}
          name="aboutPlayer"
          label="Anything else you would like us to know"
          optional
          hint="Please do not include medical information here. If the player joins, the club will ask for what it needs then."
          maxLength={LIMITS.paragraph}
          defaultValue={values.aboutPlayer}
          error={errors.aboutPlayer}
        />
        <SelectField
          id={id("howHeard")}
          name="howHeard"
          label="How did you hear about Golden Queens?"
          optional
          options={HOW_HEARD}
          placeholder="Prefer not to say"
          defaultValue={values.howHeard}
          error={errors.howHeard}
          className="sm:max-w-md"
        />
      </FormSection>

      <FormSection step={6} title="Consent">
        <CheckboxField
          id={id("consentDataProcessing")}
          name="consentDataProcessing"
          defaultChecked={values.consentDataProcessing === "on"}
          error={errors.consentDataProcessing}
          label={
            <>
              I agree that Golden Queens SC may keep and use the information in this form to consider the application
              and to contact me about it, as explained in{" "}
              <a href="#privacy-notice" className={linkClass}>
                how we use your information
              </a>
              .
            </>
          }
        />
        <CheckboxField
          id={id("consentSafeguarding")}
          name="consentSafeguarding"
          defaultChecked={values.consentSafeguarding === "on"}
          error={errors.consentSafeguarding}
          label={
            <>
              I have read{" "}
              <Link href="/academy#welfare" className={linkClass}>
                how the club looks after its players
              </Link>{" "}
              and confirm the information in this application is true. If I am completing it for a player under 18, I
              am her parent or legal guardian and she would like to apply.
            </>
          }
        />
      </FormSection>
    </div>
  );
}
