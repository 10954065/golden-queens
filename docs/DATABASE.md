# Database

PostgreSQL 17 with [Drizzle ORM](https://orm.drizzle.team) (0.45) and
drizzle-kit for migrations.

## Local setup

Requires Docker Desktop.

```bash
cp .env.example .env.local   # DATABASE_URL already matches docker-compose.yml
npm run db:up                # Postgres 17 on 127.0.0.1:5446 (waits until healthy)
npm run db:migrate           # apply SQL migrations from ./drizzle
npm run db:seed              # structural reference data (news categories)
```

| Command | Purpose |
| --- | --- |
| `npm run db:up` / `db:down` | Start / stop the local container (data persists in the `pgdata` volume) |
| `npm run db:generate` | Create a new SQL migration after editing `src/db/schema/*` |
| `npm run db:migrate` | Apply pending migrations to `DATABASE_URL` |
| `npm run db:seed` | Insert reference data; idempotent |
| `npm run db:studio` | Browse data with Drizzle Studio |

The seed inserts **only** structural data. It never creates players,
fixtures, results, sponsors or any other club fact.

## Changing the schema

1. Edit the relevant module in [`src/db/schema/`](../src/db/schema).
2. `npm run db:generate -- --name short_description` and review the SQL in
   `drizzle/`.
3. `npm test` — the schema tests apply every migration to an in-memory
   Postgres (PGlite) and verify the constraints.
4. `npm run db:migrate`.
5. Commit the schema change **and** the generated migration together.

Never edit a migration that has already been applied to a shared database;
add a new one instead.

## Schema overview

| Module | Tables | Notes |
| --- | --- | --- |
| `auth.ts` | `users`, `sessions` | Roles: `super_admin`, `content_admin`, `editor`. Sessions are keyed by the SHA-256 of the cookie token |
| `media.ts` | `media_assets`, `galleries`, `gallery_items` | Images via a storage driver; videos as provider embeds |
| `team.ts` | `players`, `staff` | No dates of birth or contact details. Publishing requires recorded consent (DB check). Profile text: `bio`, `football_background`, `development_focus` (all optional) |
| `content.ts` | `news_categories`, `articles`, `club_milestones` | Markdown bodies; published articles and milestones require a publication date |
| `matches.ts` | `competitions`, `competition_standings`, `fixtures`, `fixture_events`, `fixture_squad_members` | Statuses: scheduled, live, completed, postponed, cancelled. Completed matches require a score. Each fixture has a URL slug (`/fixtures/<slug>`) |
| `submissions.ts` | `academy_applications`, `partnership_enquiries`, `contact_messages`, `newsletter_subscribers` | **Private personal data** — admin-only, never exposed publicly |
| `system.ts` | `site_settings`, `audit_logs`, `rate_limits` | Editable settings, append-only audit trail, throttling counters |

### Integrity rules enforced by Postgres

- A player profile cannot be `published` without consent evidence:
  `publication_consent`, who gave it (`player` or `guardian`) and when.
  Staff profiles need consent and its date. Published records of every
  type need a `published_at`.
- Media assets carry `usage_consent_confirmed`; the admin layer only lets
  confirmed assets appear on public pages (photos of identifiable people,
  many of whom may be minors).
- A fixture marked `completed` must have both scores; unplayed fixtures
  (scheduled, postponed, cancelled) cannot carry a score; scores are never
  negative.
- Admin and subscriber emails must be stored lower-case, so the unique
  indexes also prevent case-variant duplicates.
- Newsletter rows are internally consistent: `confirmed` needs
  `confirmed_at`, `unsubscribed` needs `unsubscribed_at`, and a confirmation
  token is always stored with its expiry.
- `audit_logs` is append-only: a trigger (migration `0001`) rejects UPDATE,
  DELETE and TRUNCATE. The only permitted change is the foreign key clearing
  `actor_id` when an admin account is deleted.
- An academy application must carry data-processing and safeguarding
  consent; when a guardian consents, guardian name and phone are required.
- Deleting an admin account never deletes the content or submissions they
  touched (`ON DELETE SET NULL`). Only rows that cannot exist without their
  parent cascade: sessions, gallery items, match events, matchday squad
  entries (with their fixture or player) and table rows (with their
  competition).
- Player and staff slugs must be URL-safe (`^[a-z0-9]+(-[a-z0-9]+)*$`, the
  same pattern as `src/lib/slug.ts`, migration `0003`). Player slugs may not
  be `staff`, which would shadow the fixed `/team/staff` route.
- Fixture slugs are unique and URL-safe, and may not be `results` or
  `tables`, which would shadow `/fixtures/results` and `/fixtures/tables`
  (migration `0004`). Competition slugs use the same pattern. Migration
  `0004` gives any existing fixture a `match-<id>` slug before the column
  becomes required.
- A competition table can only be `published` with a `standings_as_of`
  date. Table rows are unique per team, at most one row per competition is
  Golden Queens, positions start at 1, no count is negative and
  `won + drawn + lost = played`.
- A matchday squad lists a player once per fixture, has at most one
  captain, and shirt numbers are 1 to 99.
- A match event names its subject either through a linked player or a
  typed `subject_name`, never both (migration `0005`). Typed names are for
  opposition players only.
- Club milestones cannot predate the founding: `year >= 2026`, and `month`
  is either empty (year-only milestone) or 1–12. The About page timeline
  lists only published milestones whose `published_at` has passed, capped at
  100 rows.
- Every content table has `is_demo`; demonstration records are always
  labelled on the public site, and demo player profiles are `noindex`.

### Public squad and staff queries

- `/team`, `/team/[slug]` and `/team/staff` list only rows that are
  `published`, have `publication_consent` and a `published_at` that has
  passed. Photos are shown only from image assets with
  `usage_consent_confirmed`; otherwise the card shows the player's initials.
- Public types (`PlayerCard`, `PlayerProfile`, `StaffProfile`) carry no
  consent details; listings are capped (200 players, 100 staff).
- Player statistics are never entered by hand. Goals (`goal`,
  `penalty_goal`), yellow and red cards are counted from `fixture_events`
  for Golden Queens on fixtures that are `completed` **and** published. A
  real player's statistics never include demo fixtures; with no events the
  profile shows no statistics panel at all.
- Public reads are cached for up to an hour and tagged `players`, `staff`,
  `media` and `fixtures` (`src/lib/cache-tags.ts`). Every admin mutation
  that publishes, unpublishes, changes consent or swaps a photo **must** call
  `updateTag` for the affected tags, so a withdrawn consent takes effect
  immediately rather than when the cache expires.
- Publication consent covers the player's full name and photo: a profile
  shows the full name alongside any `known_as` name, and the admin consent
  wording must say so. Player and staff photos need meaningful `alt_text`.
- Pages that list demonstration records (`/team`, `/team/staff`, a demo
  profile) are `noindex` via `withDemoRobots()` in `src/lib/seo.ts`.

### Public match queries

- `/fixtures` lists published fixtures that are not completed and either
  postponed or kicking off no more than three hours ago (`LIVE_WINDOW_MS`).
  `/fixtures/results` lists published fixtures that are completed, or past
  that window and not postponed. The two lists never overlap and together
  cover every published fixture; a past match without a confirmed score
  shows "Result to follow" rather than a guessed result.
- A match report is linked only when its article is published and its
  `published_at` has passed. Opponent crests appear only from assets with
  `usage_consent_confirmed`; otherwise the opponent's initials are shown.
- Match pages name a Golden Queens player only through a linked public
  profile (published, consented, `published_at` passed). A real fixture
  never names a demo player. Events for a Golden Queens player without a
  public profile show the team name only; `subject_name` is for opposition
  players. Matchday squads list only public profiles and say when others
  are not listed. A linked player counts only on events whose subject is a
  club player, and an event's note is withheld when the event is linked to
  a player who cannot be named.
- Demo flags never mix: a match names only players with the same `is_demo`
  value, a report links only when its demo flag matches the match, and a
  match in a demonstration competition is treated as demonstration content.
- Free text (`note`, `status_note`, `ticket_info`, table notes) is
  published as written. The admin forms must tell editors never to name a
  player there; use the player link instead.
- `/fixtures/tables` shows only competitions whose table is `published`,
  with the as-of date and source the organiser supplied. Tables are
  entered as supplied, never calculated from our own results.
- `SportsEvent` structured data is emitted only for non-demo fixtures, and
  a location only when a venue is recorded.
- Match reads are tagged `fixtures`, `players`, `media` and `articles`.
  Admin mutations to fixtures, events, squads, competitions or tables must
  call `updateTag(CACHE_TAGS.fixtures)`.

### Privacy

- Raw IP addresses are never stored — only a keyed hash used for rate
  limiting.
- Newsletter confirmation tokens are stored hashed; unsubscribe links are
  HMAC-signed, so no unsubscribe secret is stored.
- Applicant and enquiry records are visible only inside `/admin` to roles
  with the matching permission.

### Conventions

- `updated_at` is refreshed by Drizzle (`$onUpdate`). All writes go through
  Drizzle, so raw SQL maintenance must set it explicitly.
- Public queries for dated content must also filter `published_at <= now()`
  so scheduled items stay hidden until their time.

## Production

Use a managed PostgreSQL (for example Neon or Supabase via the Vercel
Marketplace). Set `DATABASE_URL` and run `npm run db:migrate` as part of each
deploy, before the new version receives traffic. The migration script takes
a Postgres advisory lock, so concurrent deploys cannot race.

- Providers that require TLS supply `?sslmode=require` in the connection
  string; keep it.
- On serverless hosting, prefer the provider's **pooled** connection string.
  The app pool is capped at 10 connections per instance, with a 5 s
  connection timeout and a 15 s statement timeout so a database outage fails
  fast instead of hanging requests.
- `AUTH_SECRET` is mandatory in production whenever `DATABASE_URL` is set.
