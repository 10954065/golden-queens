import "server-only";
import { cacheLife } from "next/cache";

/*
 * Cache lifetimes for public reads, called inside a "use cache" function.
 * A failed read is kept only briefly so an outage is not served for long.
 */

/**
 * For reads whose answer moves with the clock (the next match, a scheduled
 * article going live): still prerendered, refreshed at most every minute.
 */
export function cacheForClock(ok: boolean): void {
  if (ok) {
    cacheLife("minutes");
  } else {
    cacheLife("seconds");
  }
}

/** For content that changes only when an editor saves it (which also expires its cache tag). */
export function cacheForContent(ok: boolean): void {
  if (ok) {
    cacheLife("hours");
  } else {
    cacheLife("seconds");
  }
}
