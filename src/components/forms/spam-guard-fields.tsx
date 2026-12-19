"use client";

import { useEffect, useRef } from "react";
import { ELAPSED_FIELD, HONEYPOT_FIELD } from "@/lib/security/form-guard";

/**
 * Invisible anti-spam fields for public forms: a honeypot that people never
 * see or reach, and the time between the form appearing and being submitted.
 * Checked on the server by `inspectSubmission`. Forms still work without
 * JavaScript (the timing is then simply absent).
 */
export function SpamGuardFields() {
  const elapsedRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = elapsedRef.current;
    const form = input?.form;
    if (!input || !form) return;

    const startedAt = performance.now();
    // Listens on the form itself, so it runs before React's delegated
    // handler reads the FormData for the server action.
    const recordElapsed = () => {
      input.value = String(Math.round(performance.now() - startedAt));
    };
    form.addEventListener("submit", recordElapsed);
    return () => form.removeEventListener("submit", recordElapsed);
  }, []);

  return (
    <>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input ref={elapsedRef} type="hidden" name={ELAPSED_FIELD} defaultValue="" />
    </>
  );
}
