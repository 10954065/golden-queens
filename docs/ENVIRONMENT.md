# Environment variables

Copy [`.env.example`](../.env.example) to `.env.local` (git-ignored) and fill
in what you need. The contract is validated with Zod in
[`src/lib/env-schema.ts`](../src/lib/env-schema.ts); an invalid value stops
the server with a message naming every bad key.

**Every integration is optional at boot.** Without a value the related
feature reports that it is not configured — it never pretends to work.

| Variable | Required for | Format | Without it |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph, email links | `https://…` | Falls back to `http://localhost:3100` |
| `DATABASE_URL` | All dynamic content, forms, admin | `postgres://user:pass@host:port/db` | Public pages show empty states; forms and admin report that the database is not configured |
| `AUTH_SECRET` | Admin sessions, unsubscribe links, IP hashing for rate limits | ≥ 32 random characters | Features needing it refuse to run with a clear error. **Mandatory in production whenever `DATABASE_URL` is set** — startup fails without it |
| `RESEND_API_KEY` | Sending email (confirmations, notifications) | `re_…` | Emails are logged on the server, not sent |
| `MAIL_FROM` | Sender identity for email | `Name <address@domain>` | Email sending is disabled |
| `CLUB_INBOX_EMAIL` | Notifying the club of new submissions | email address | Submissions are stored and visible in /admin only |
| `BLOB_READ_WRITE_TOKEN` | Media uploads in production (Vercel Blob) | token | Uploads go to `public/uploads` (development only) |

Generate a secret with:

```bash
openssl rand -base64 48
```

## Rules

- Never commit `.env`, `.env.local` or any real credential. Only
  `.env.example` is tracked.
- Variables prefixed `NEXT_PUBLIC_` are bundled into the browser. Never put a
  secret in one.
- Application code reads configuration through `getServerEnv()` /
  `requireEnv()` in [`src/lib/env.ts`](../src/lib/env.ts), never directly
  from `process.env`.
