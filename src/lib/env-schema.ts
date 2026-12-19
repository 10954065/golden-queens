import { z } from "zod";

/**
 * Environment contract. Pure module (no `server-only`) so that tests and CLI
 * scripts can validate configuration too. Application code reads the cached
 * result through `getServerEnv()` in ./env.ts instead.
 *
 * Every integration is optional at boot: the site runs, builds and renders
 * elegant empty states without a database, mail provider or blob store, and
 * each feature that needs one asks for it explicitly via `requireEnv`.
 */

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());

const envShape = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: optional(z.url({ protocol: /^https?$/, error: "must be an http(s) URL" })),
  DATABASE_URL: optional(z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgres:// connection URL" })),
  AUTH_SECRET: optional(z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)")),
  RESEND_API_KEY: optional(z.string().startsWith("re_", "must be a Resend API key (starts with re_)")),
  MAIL_FROM: optional(z.string().min(3)),
  CLUB_INBOX_EMAIL: optional(z.email("must be an email address")),
  BLOB_READ_WRITE_TOKEN: optional(z.string().min(10)),
});

/**
 * A production deployment with a database stores sessions, unsubscribe links
 * and hashed IPs, all keyed by AUTH_SECRET — so it must be set there.
 */
export const serverEnvSchema = envShape.superRefine((env, ctx) => {
  if (env.NODE_ENV === "production" && env.DATABASE_URL && !env.AUTH_SECRET) {
    ctx.addIssue({
      code: "custom",
      path: ["AUTH_SECRET"],
      message: "is required in production when DATABASE_URL is set",
    });
  }
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export class EnvValidationError extends Error {
  constructor(readonly issues: readonly string[]) {
    super(`Invalid environment configuration:\n${issues.map((issue) => `  • ${issue}`).join("\n")}`);
    this.name = "EnvValidationError";
  }
}

export function parseServerEnv(source: Readonly<Record<string, string | undefined>>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    throw new EnvValidationError(
      result.error.issues.map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`),
    );
  }
  return result.data;
}

export class MissingEnvError extends Error {
  constructor(key: keyof ServerEnv, purpose: string) {
    super(`${key} is not set, but it is required for ${purpose}. See docs/ENVIRONMENT.md.`);
    this.name = "MissingEnvError";
  }
}

/** Returns a configured value or throws a descriptive MissingEnvError. */
export function pickRequired<K extends keyof ServerEnv>(
  env: ServerEnv,
  key: K,
  purpose: string,
): NonNullable<ServerEnv[K]> {
  const value = env[key];
  if (value === undefined || value === null) throw new MissingEnvError(key, purpose);
  return value as NonNullable<ServerEnv[K]>;
}
