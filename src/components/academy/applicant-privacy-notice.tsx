import { PrivacyNotice } from "@/components/forms/privacy-notice";
import { applicantPrivacyNotice } from "@/content/academy";

/** The privacy notice for the application form; its consent checkbox links here. */
export function ApplicantPrivacyNotice() {
  return <PrivacyNotice sections={applicantPrivacyNotice} covers="the player application form on this page" />;
}
