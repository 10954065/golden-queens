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
  Migration `0006` tightens this: a guardian must also give their
  relationship to the player, a player who completes the form herself must
  give her own phone (`academy_applications_contact_check`), and must be 18
  or over on the day of consent (`academy_applications_minor_consent_check`,
  measured in UTC). For a player under 18 only a parent or guardian can
  consent, so the player's own phone is left empty and the guardian is the
  contact.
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
- Article, news category and gallery slugs are URL-safe (migration
  `0007`). Article slugs may not be `page` or `category`, which would shadow
  `/news/page/<n>` and `/news/category/<slug>`. Migration `0007` repairs any
  existing slug that breaks these rules (`article-<id>`, `category-<id>`,
  `gallery-<id>`) before adding the checks. It also rewords three seeded
  category descriptions that implied unconfirmed activity, only where the
  text is still the original seed. The seed never overwrites a category, so
  wording changes to `src/content/news-categories.ts` need a migration like
  this one.
- A gallery may have a `category` (`gallery_category`: matches, training,
  team, events, community, highlights); the labels live in
  `src/content/gallery-categories.ts`, and a test keeps them in step with
  the enum.
- Every content table has `is_demo`; demonstration records are always
  labelled on the public site, and demo player profiles are `noindex`.
- Contact and partnership choices are Postgres enums (migration `0008`):
  `contact_topic` (general, joining, partnership, media, press, other),
  `partner_type` (business, organisation, education, healthcare,
  individual, football) and `partnership_interest[]` (club_sponsorship,
  player_development, education, health_welfare, kit_equipment, community,
  football, undecided). The labels live in
  [`src/features/enquiries/options.ts`](../src/features/enquiries/options.ts),
  and a test keeps them in step with the enums. A partnership enquiry must
  name its organisation unless it comes from an individual
  (`partnership_enquiries_organisation_check`). Before changing the column
  types, migration `0008` maps any unknown topic to `other`, drops unknown
  or repeated interests, and marks existing enquiries as from an
  `organisation`.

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

### Public news and media queries

- `/news` and its category and page listings show articles that are
  `published` with a `published_at` that has passed, newest first, twelve
  to a page. Featured stories are the live articles with `is_featured`. A
  category is listed only while it has a live article. Reads refresh at
  most every minute, so a scheduled article goes live on time.
- Reading time is `reading_minutes` when the editor sets it, otherwise
  counted in SQL from the body (200 words a minute, at least one), so the
  Markdown never has to leave the database for a listing.
- A byline is `byline_name` exactly as typed; the author's account name in
  `users` is never shown. Without a byline the club is the author.
- An article links to its match only when a published fixture names it as
  its `report_article_id`. Related stories prefer the same category, then
  the newest.
- `/media` lists published galleries whose `published_at` has passed and
  that hold at least one item that may be shown: an image with a stored URL,
  or a YouTube or Vimeo video whose id matches the provider's pattern, in
  either case with `usage_consent_confirmed`. Anything else in a gallery is
  left out as if it were not there. Galleries are ordered by `event_date`
  (newest first, undated last), then publication.
- The "Club photography" section on `/media` does not come from the
  database. It shows the club's own processed photos from
  `src/content/photos.json` (see `npm run assets`), so it is not seeded and
  an editor cannot delete it from the admin. To remove a photo, take it out
  of `scripts/process-assets.mjs`, re-run the pipeline, and delete its file
  from `public/images/club/` (the pipeline does not delete old output).
- `NewsArticle` structured data names only the publisher, the byline, the
  dates and the cover; it is never emitted for demonstration articles.
- News reads are tagged `articles`, `media` and `fixtures`; media reads
  `galleries` and `media`. Admin mutations to articles, categories,
  galleries or asset consent must call `updateTag` for those tags.

### Player applications

The form at `/join` posts to the `submitApplication` server action
([`src/features/recruitment/actions.ts`](../src/features/recruitment/actions.ts)).
It works without JavaScript; with it, the browser runs the same Zod rules
first ([`schema.ts`](../src/features/recruitment/schema.ts)) so most
mistakes show without a round trip.

1. **Spam guard.** A filled honeypot gets a normal-looking confirmation and
   nothing is stored. A form sent in under 1.5 s is asked to send again
   (it could be a family using autofill, so it is never silently dropped).
2. **Validation.** Only the 20 known fields are read, with control
   characters, direction overrides and zero-width spaces removed. The person completing
   the form says whether they are the player or a parent or guardian; the
   fields for the other route are discarded. Age is worked out on the Ghana
   date: a player under 18 must apply through a guardian, and the guardian
   route is refused for an adult. Phone numbers are stored as digits with an
   optional leading `+`.
3. **Rate limits** (fixed windows in `rate_limits`): 6 applications an hour
   per IP hash, 5 a day per contact phone (keyed on a hash of its last nine
   digits, so `024…` and `+23324…` count together), 100 an hour across the
   whole site, and 3 acknowledgement emails a day per inbox (plus tags and
   Gmail dots ignored). The per-IP limit relies on the proxy setting
   `X-Real-IP` itself, as Vercel and a standard nginx setup do; behind a
   proxy that passes the client's own header through, only the site-wide
   ceiling holds.
4. **Storage.** The row gets a reference such as `GQ-7K3M-Q9TX`
   ([`reference.ts`](../src/features/recruitment/reference.ts)); a
   collision on the unique index is retried up to three times. Status starts
   at `received`.
5. **Email.** An acknowledgement goes to the contact address if one was
   given, and a notification to `CLUB_INBOX_EMAIL` if set. Both carry the
   reference only, never a name, age or phone. A failed email is logged
   without the address and never undoes the saved application.

Database errors are logged through `describeDbError()`
([`src/db/errors.ts`](../src/db/errors.ts)), which keeps the SQLSTATE and
constraint name only: Drizzle's own error message includes the query
parameters, which here are the applicant's personal details.

Reviewing applications and changing their status belong to the admin area
(phase 9). There is no public read path for applications.

**Club decisions to confirm before launch.** The privacy notice on `/join`
([`src/content/academy.ts`](../src/content/academy.ts)) deliberately states
no retention period, no named welfare or safeguarding contact and no age
groups, because the club has not confirmed them. It also says applications
are not shared outside the club. Confirm each of these, then update the
notice:

- how long applications are kept, and how deletion requests are handled;
- who the welfare and safeguarding contact is;
- the age groups the programme takes;
- that no one outside the club sees applications.

### Contact messages and partnership enquiries

The contact form at `/contact` and the partnership enquiry form at
`/partnerships#enquire` post to `submitContactMessage` and
`submitPartnershipEnquiry`
([`src/features/enquiries/actions.ts`](../src/features/enquiries/actions.ts)).
They follow the same steps as player applications, through one shared flow
([`handlers.ts`](../src/features/enquiries/handlers.ts)):

1. **Spam guard.** The same honeypot and timing check as `/join`.
2. **Validation** ([`schema.ts`](../src/features/enquiries/schema.ts)).
   Only the known fields are read and cleaned. A contact message needs a
   name, an email address, a topic, a subject and a message (phone is
   optional). A partnership enquiry needs the kind of partner, a contact
   name, an email address, at least one way of working together and a
   message; the organisation is required unless the enquiry is from an
   individual, whose organisation and role are discarded.
3. **Rate limits.** Contact: 5 an hour per IP hash, 5 a day per email
   address, 100 an hour site-wide. Partnerships: 5 an hour per IP hash, 3 a
   day per email address, 50 an hour site-wide. The email key is a hash of
   the address with plus tags and Gmail dots ignored. Acknowledgement emails
   from both forms share one limit of 3 a day per inbox.
4. **Storage.** References look like `GQC-7K3M-Q9TX` (contact) and
   `GQP-7K3M-Q9TX` (partnership)
   ([`reference.ts`](../src/features/enquiries/reference.ts)), retried up to
   three times on a collision. Status starts at `new` (then `in_progress`,
   `responded`, `closed`).
5. **Email.** An acknowledgement to the sender and a notification to
   `CLUB_INBOX_EMAIL` if set. Neither repeats anything the sender typed: the
   club's notification names the topic, or the kind of partner and the
   chosen interests, with the reference. A failed email never undoes the
   saved message.

There is no public read path for either table; reading and answering them
belong to the admin area (phase 9).

### Site settings

`site_settings` holds the club details that are not confirmed yet, so the
club can add them in Admin, Settings without a code change. Public pages
read three keys through `getPublicSettings()`
([`src/lib/settings/queries.ts`](../src/lib/settings/queries.ts)), cached
under the `site-settings` tag; an admin edit must call
`updateTag("site-settings")`.

| Key | Value (JSON) | Shown on |
| --- | --- | --- |
| `contact` | `{ "email": "…", "phone": "024 000 0000", "whatsapp": "…" }`, each optional | `/contact` and the footer |
| `social` | `[{ "platform": "instagram", "url": "https://www.instagram.com/…" }]` | `/contact` and the footer |
| `location` | `{ "verified": true, "latitude": 5.6, "longitude": -0.2, "directions": "…" }` | The map on `/contact` |

Every value is checked again when read
([`schema.ts`](../src/lib/settings/schema.ts)). Phone numbers need 9 to 15
digits. A social link must be `https`, on that platform's own domain, and
appear once per platform (platforms: instagram, facebook, x, tiktok,
youtube, linkedin, whatsapp). A location must say `"verified": true`, fall
inside Ghana and keep directions under 400 characters. An invalid value is
left out and logged by key, never shown, and the page shows its clearly
marked "To be confirmed" placeholder instead.

The map loads nothing until the visitor asks for it, then frames
`https://www.openstreetmap.org/export/embed.html`. The Content Security
Policy planned for phase 10 must allow that origin in `frame-src`.

### Privacy

- Raw IP addresses are never stored — only a keyed hash used for rate
  limiting.
- Newsletter confirmation tokens are stored hashed; unsubscribe links are
  HMAC-signed, so no unsubscribe secret is stored.
- Applicant and enquiry records are visible only inside `/admin` to roles
  with the matching permission.
- Application emails, to the family and to the club, carry the reference
  only. Contact and partnership emails never repeat what the sender typed. For players under 18 the form collects the guardian's contact
  details, not the child's.

### Conventions

- `updated_at` is refreshed by Drizzle (`$onUpdate`). All writes go through
  Drizzle, so raw SQL maintenance must set it explicitly.
- Public queries for dated content must also filter `published_at <= now()`
  so scheduled items stay hidden until their time.

## Production

Use a managed PostgreSQL (for example Neon or Supabase via the Vercel
Marketplace). On Vercel, `vercel.json` runs
[`scripts/vercel-build.sh`](../scripts/vercel-build.sh) as the build command:
production builds with `DATABASE_URL` set run `npm run db:migrate` and
`npm run db:seed` before `next build`, so the schema is current before the new
version receives traffic. A failed migration fails the build and the previous
deployment keeps serving. Preview builds never migrate, because a preview may
share the production database. The migration script takes a Postgres advisory
lock, so concurrent deploys cannot race.

- Providers that require TLS supply `?sslmode=require` in the connection
  string; keep it.
- On serverless hosting, give the app the provider's **pooled** connection
  string as `DATABASE_URL`, and the direct one as `DATABASE_URL_UNPOOLED`
  (Neon's Vercel integration sets both). Migrations use the direct one: their
  advisory lock is held for a whole session, which a transaction pooler
  cannot do.
- The app pool is capped at 10 connections per instance, with a 5 s
  connection timeout and a 15 s query timeout so a database outage fails fast
  instead of hanging requests. The query timeout is enforced by the client:
  `statement_timeout` would travel in the connection's startup packet, which
  pooled connections (PgBouncer) reject.
- `AUTH_SECRET` is mandatory in production whenever `DATABASE_URL` is set.
