import "server-only";
import { parseServerEnv, pickRequired, type ServerEnv } from "./env-schema";

export type { ServerEnv } from "./env-schema";
export { MissingEnvError } from "./env-schema";

let cached: ServerEnv | undefined;

/** Validated server environment, parsed once per process. */
export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

/** A configured value, or a descriptive error naming the feature that needs it. */
export function requireEnv<K extends keyof ServerEnv>(key: K, purpose: string): NonNullable<ServerEnv[K]> {
  return pickRequired(getServerEnv(), key, purpose);
}
