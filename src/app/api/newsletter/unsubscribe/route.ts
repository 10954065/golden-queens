import { getDb, isDatabaseConfigured } from "@/db/client";
import { processUnsubscribe } from "@/features/newsletter/handlers";
import { UNSUBSCRIBE_PATH } from "@/features/newsletter/links";
import { getServerEnv } from "@/lib/env";

/**
 * RFC 8058 one-click unsubscribe. Mail providers POST here (the URL in the
 * List-Unsubscribe header) with `List-Unsubscribe=One-Click`; the signed id
 * in the query string authorises the request. A browser GET is redirected to
 * the human confirmation page instead of acting.
 */

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  const signature = searchParams.get("sig") ?? "";

  const secret = getServerEnv().AUTH_SECRET;
  if (!isDatabaseConfigured() || !secret) {
    return new Response("Unsubscribe is temporarily unavailable.", { status: 503, headers: NO_STORE });
  }

  try {
    const result = await processUnsubscribe({ db: getDb(), secret }, id, signature);
    if (result === "invalid") return new Response("Invalid unsubscribe link.", { status: 400, headers: NO_STORE });
    return new Response("You have been unsubscribed.", { status: 200, headers: NO_STORE });
  } catch (error) {
    console.error("[newsletter] one-click unsubscribe failed", error);
    return new Response("Unsubscribe failed. Please try again later.", { status: 500, headers: NO_STORE });
  }
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const target = new URL(UNSUBSCRIBE_PATH, url.origin);
  target.search = url.search;
  return Response.redirect(target, 303);
}
