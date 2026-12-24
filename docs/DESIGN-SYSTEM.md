# Golden Queens SC — Design System

The visual language combines five directions from the brief: **cinematic**
photography, **luxury sports** restraint, an **editorial magazine** type
hierarchy, **interactive** moments (the 4-3-3 pitch, match centre) and
**restrained motion**. Every colour is sampled from the club crest.

All tokens live in [`src/app/globals.css`](../src/app/globals.css) inside
Tailwind v4's `@theme` block, so each token is also a utility class
(`bg-navy-900`, `text-display-lg`, `shadow-lift`, `ease-out-expo`…).

---

## 1. Colour

### Brand scales

| Scale | Anchor | Hex | Source / role |
| --- | --- | --- | --- |
| **Navy** | `navy-600` | `#032466` | Crest ring |
| | `navy-900` | `#07112b` | "Midnight" — primary dark surface |
| | `navy-950` | `#040a1c` | Deepest surface, footer, theme colour |
| **Gold** | `gold-300` | `#ffd85a` | Crest crown — headline accent on dark |
| | `gold-400` | `#fbc516` | Crest rim — primary CTA fill |
| | `gold-700` | `#8c620b` | Gold *text* on light surfaces (WCAG AA) |
| **Crimson** | `crimson-500` | `#b41320` | Crest disc — sparing accent, alerts |
| **Ivory** | `ivory-50` | `#fdfbf6` | Warm off-white page background |
| **Charcoal** | `charcoal-900` | `#14161c` | Deep neutral for body text on ivory |
| **Stone** | `stone-200…600` | | Borders, muted text, dividers |

Full 50–950 scales exist for navy, gold and crimson.

### Rules

- **Gold is a signal, not a wash.** Use it for one CTA, one accent word, the
  active-nav bar, or a hairline rule. No gold gradients, no glow effects.
- On **light** surfaces, gold text must be `gold-700` or darker. `gold-300/400`
  is reserved for dark surfaces.
- **Crimson** is an accent (crest details, live-match indicator, destructive
  actions) and never a large background.
- Dark sections add the `surface-dark` class, which remaps the semantic
  tokens (`--background`, `--foreground`, `--border`, `--ring`…) so shadcn/ui
  components automatically render correctly on navy. The `on-dark:` variant
  styles any element inside a dark surface.

### Semantic tokens (shadcn bridge)

`background`, `foreground`, `primary`, `secondary`, `muted`, `accent`,
`destructive`, `border`, `input` and `ring` map onto the brand scales in
`:root` (light) and `.surface-dark` (dark). Prefer brand tokens in bespoke
layouts and semantic tokens inside shared UI primitives.

---

## 2. Typography

| Role | Family | Token / utility | Use |
| --- | --- | --- | --- |
| Display | **Sora** | `font-display` | Headlines, navigation, buttons, statements, numerals |
| Body | **Manrope** | `font-sans` (default) | Paragraphs, UI text |

The site uses exactly these two families, both loaded through `next/font`
([`src/lib/fonts.ts`](../src/lib/fonts.ts)). Do not add a third face:

- **Statements and pull quotes** are Sora at `font-medium` with tight
  tracking. Emphasis inside them is colour (`text-crimson-600`), never italics.
- **Numerals** (scores, shirt numbers, years, statistics) are Sora at
  `font-extrabold`, with `tabular` where figures need to line up.

### Scale

| Utility | Size (fluid) | Line height | Tracking |
| --- | --- | --- | --- |
| `text-display-2xl` | 3.4rem → 11.75rem | 0.86 | -0.045em |
| `text-display-xl` | 2.9rem → 8rem | 0.90 | -0.04em |
| `text-display-lg` | 2.4rem → 5.5rem | 0.95 | -0.035em |
| `text-display-md` | 2rem → 3.75rem | 1.02 | -0.03em |
| `text-display-sm` | 1.6rem → 2.5rem | 1.10 | -0.02em |
| `text-lead` | 1.125rem → 1.375rem | 1.6 | — |
| `text-eyebrow` | 0.75rem | 1.2 | 0.22em (uppercase) |

The `eyebrow` utility combines the eyebrow size with uppercase, weight and
tracking. Use `tabular` for aligned numerals in tables and scores.

---

## 3. Space & layout

| Token | Value | Use |
| --- | --- | --- |
| `gutter` | clamp(1.25rem → 3.5rem) | Horizontal page padding |
| `section` | clamp(5rem → 10rem) | Vertical rhythm between major sections |
| `section-sm` | clamp(3.5rem → 6rem) | Tighter sections, footers |
| `header` | 4.5rem | Fixed header height (`--header-h`) |

Containers: `container-site` (90rem) for most content, `container-wide`
(112rem) for cinematic layouts, `max-w-prose` (44rem) for long-form reading.
An extra `3xl` breakpoint (120rem) handles very large displays.

---

## 4. Shape & depth

- **Radius** — deliberately tight: buttons `3px`, cards/panels `4px`
  (`--radius: 0.5rem` drives the shadcn scale for form controls). Sharp
  edges read as athletic and premium; avoid pill shapes except for tags.
- **Shadows** — `shadow-hairline` (1px outline), `shadow-card` (resting),
  `shadow-lift` (hover/raised), `shadow-cinematic` (hero panels, dropdowns).
- **Texture** — the `grain` utility adds a subtle SVG film grain to dark
  sections. Eyebrows and headings have no decorative rule or dash in front
  of them; hierarchy comes from size, weight and colour.

---

## 5. Motion

| Token | Value | Use |
| --- | --- | --- |
| `ease-out-expo` | cubic-bezier(0.16, 1, 0.3, 1) | Reveals, entrances |
| `ease-out-quart` | cubic-bezier(0.25, 1, 0.5, 1) | Hover, small UI |
| `ease-in-out-quart` | cubic-bezier(0.76, 0, 0.24, 1) | Looping cues |

JavaScript durations ([`src/lib/motion.ts`](../src/lib/motion.ts)): `fast`
0.15s · `base` 0.3s · `slow` 0.6s · `reveal` 0.9s · `cinematic` 1.2s.

CSS animations: `animate-rise`, `animate-fade`, `animate-ken-burns` (slow
hero photo drift), `animate-scroll-cue`, `animate-marquee`.

**Principles**

1. Motion clarifies — reveal content once as it enters; never loop decorative
   motion near reading text.
2. Animate only `transform`, `opacity` and `clip-path`.
3. `prefers-reduced-motion` is honoured globally: Motion runs with
   `reducedMotion="user"`, parallax switches off, and a CSS kill-switch
   neutralises keyframe animations.
4. Content is never hidden behind animation. `Reveal` and scroll-triggered
   `TextReveal` render content in its final state; only once the visitor
   scrolls does content just below the fold hide, to fade in as it arrives
   (`useScrollReveal`, rules in `reveal-utils.ts`). So a full-page
   screenshot, a print or PDF (a `@media print` override for
   `[data-reveal]`), a link preview and the page before JavaScript loads all
   show everything. Hero headlines (`TextReveal immediate`) rise on load and
   have a `<noscript>` override for when JavaScript is off.
5. Never branch rendered markup on `useReducedMotion()` — it is `false` on the
   server and can be `true` on the first client render, which causes a
   hydration mismatch. Cancel motion in CSS instead (e.g.
   `motion-reduce:transform-none!` beats Motion's inline transform). Reading it
   inside an effect, as `Counter` does, is fine.
6. Put the in-view trigger on an element that is visible *before* it
   animates. A line masked by `overflow-hidden` and translated below its mask
   is almost entirely out of view, so `whileInView` on the line itself can
   fail to fire (most often on mobile). `TextReveal` observes the unclipped
   wrapper and drives each line through variants with a `custom` index for
   the stagger.

---

## 6. Components

| Component | Location | Notes |
| --- | --- | --- |
| `Button` | `components/ui/button.tsx` | Variants: `default`, `gold`, `crimson`, `navy`, `outline`, `outline-light`, `secondary`, `ghost`, `destructive`, `link`; sizes `xs`–`xl` and icon sizes |
| `PageHero` | `components/sections/page-hero.tsx` | Dark cinematic hero with optional photo, breadcrumbs, masked title reveal |
| `SectionHeading` | `components/sections/section-heading.tsx` | Eyebrow + display title + lead + action slot |
| `EmptyState` | `components/feedback/empty-state.tsx` | Elegant "nothing published yet" panels — used instead of placeholder data |
| `ClubPhoto` | `components/media/club-photo.tsx` | `next/image` with blur placeholder and focal point from the photo manifest |
| `Reveal`, `TextReveal`, `Parallax`, `Counter` | `components/motion/*` | Reduced-motion-aware motion primitives |
| `Crest`, `CrownMark`, `Wordmark` | `components/brand/*` | Brand marks. When `CrownMark` is a clipped watermark, place the clip between the points and the base bars (viewBox y 34–37) so no sliver of a bar shows at the edge |
| `DemoBadge` | `components/feedback/demo-badge.tsx` | Dashed "Demonstration content" pill — mandatory on every card rendering an `is_demo` record. `compact` shows "Demo" on small screens for narrow cards; screen readers always hear the full label |
| `FormationPitch` | `components/club/formation-pitch.tsx` | Interactive planned 4-3-3: phase tabs (roving tabindex, arrow/Home/End keys), position markers (`aria-pressed`), live role panel. Always captioned as the *planned* model |
| `PitchMarkings` | `components/club/pitch-markings.tsx` | Decorative pitch lines (`aria-hidden`) shared by `FormationPitch` and the static mini formation in `IdentityTeaser` |
| `OnThisPage` | `components/sections/on-this-page.tsx` | Pill links to the sections of a long page, passed as `PageHero` children. Each anchor must match a section `id` |
| `ClubTimeline` | `components/club/club-timeline.tsx` | Editorial timeline: the founding entry (2026, from the backstory), then milestones published in `club_milestones`, then an open "next chapter" entry. Never add a milestone in code |
| `JsonLd` | `components/seo/json-ld.tsx` | Renders structured data with `<` escaped. Only pass server-built objects (e.g. `breadcrumbJsonLd`), never user input or unverified claims |
| `valueIcons` | `components/club/value-icons.ts` | The single icon mapping for the four club values. Use it everywhere a value is shown |
| `SpamGuardFields` | `components/forms/spam-guard-fields.tsx` | Honeypot + fill-time fields for every public form; pair with `inspectSubmission()` server-side |
| `NewsletterSignup` | `features/newsletter/components/newsletter-signup.tsx` | Footer sign-up (dark surface). `id="newsletter"` is the anchor for "get news by email" links across the site |
| `SquadPlayerCard` | `components/squad/player-card.tsx` | 3:4 portrait card linking to `/team/[slug]`: a consented photo, or the crown and initials on navy (never a stand-in photo); outlined shirt number; compact `DemoBadge`. Grids are two columns on mobile, four from `lg` |
| `SquadBrowser` | `components/squad/squad-browser.tsx` | Client filtering over the server-rendered squad: native radio pills (position with counts; squad only when more than one exists), accent-insensitive search by name or shirt number, URL state (`?position=&squad=&q=`) via `history.replaceState`, `aria-live` result summary. "Clear filters" returns focus to the search field |
| `SquadComingSoon` | `components/squad/squad-coming-soon.tsx` | Empty-squad panel (homepage and `/team`). Pass `headingLevel` so the outline never skips a level |
| `PlayerHero`, `PlayerStory` | `components/squad/player-hero.tsx`, `player-story.tsx` | Profile hero (facts `dl`, giant outlined number) and the Biography / Football background / Development sections. Empty sections are omitted; the match record appears only when published match events exist |
| `StaffProfileCard`, `TechnicalTeam` | `components/team/*` | Staff grouped by department (coaching first) with bio and qualifications exactly as entered; an `EmptyState` until appointments are published |
| `NotFoundContent` | `components/feedback/not-found-content.tsx` | The 404 panel without chrome. `app/not-found.tsx` wraps it in header and footer for unmatched URLs; `app/(site)/not-found.tsx` renders it inside the site layout when a page calls `notFound()` |
| `FilterPills` | `components/ui/filter-pills.tsx` | Native radio pills shared by the squad and fixture browsers. Counts are optional |
| `MatchCentreNav` | `components/fixtures/match-centre-nav.tsx` | Fixtures / Results / Tables tabs under each match centre hero, with `aria-current` on the open tab |
| `FixtureFeatureCard` | `components/fixtures/fixture-feature-card.tsx` | Dark spotlight card for the next match or latest result (homepage and `/fixtures`). Links to the match page and, when one is published, the report |
| `FixtureRow`, `FixtureBrowser` | `components/fixtures/fixture-row.tsx`, `fixture-browser.tsx` | Light match cards grouped by month (Ghana time). Competition filter pills appear only when more than one competition is listed; URL state `?competition=`. Each card is one stretched link to `/fixtures/[slug]` |
| `TeamCrest`, `MatchStateBadge`, `OutcomeBadge` | `components/fixtures/team-crest.tsx`, `match-badges.tsx` | Club crest, or a consented opponent crest, or initials. Badges show live, postponed, cancelled and "result to follow"; W/D/L letters always carry the full word for screen readers |
| `MatchHero`, `MatchTimeline`, `MatchdaySquad`, `MatchFacts`, `MatchReportCard` | `components/fixtures/*` | The match page. The scoreboard is visual only, with an `sr-only` heading and score sentence. Timeline and squad name Golden Queens players only through public profiles; empty sections are omitted |
| `StandingsTable` | `components/fixtures/standings-table.tsx` | A competition table exactly as supplied, with its as-of date and source. The Golden Queens row is highlighted; GF/GA hide below `sm` |
| `TextField`, `TextAreaField`, `SelectField`, `ChoiceCards`, `CheckboxCards`, `CheckboxField` | `components/forms/form-controls.tsx` | Native controls for public forms on light surfaces: visible labels, "(optional)" tags, hints and errors linked by `aria-describedby`, `aria-invalid` on the field (on the `radiogroup` for `ChoiceCards`, on each box for `CheckboxCards`, a `fieldset` with one hint and one error for the group). Each radio's or checkbox's id is `${groupId}-${value}` |
| `ErrorSummary` | `components/forms/error-summary.tsx` | The list of problems shown above a form after a failed submit. It takes focus; each link focuses its field and scrolls it to the centre, clear of the sticky header |
| `ApplicationForm` | `features/recruitment/components/application-form.tsx` | The `/join` form. One page, no steps: CSS `:has()` on the "who is completing" radios shows the player or the guardian contact block, so it works without JavaScript. On success it is replaced by `ApplicationReceived` (reference, copy button, next steps) |
| `ProgrammeAreas`, `DevelopmentPace`, `WelfareCommitments` | `components/academy/*` | The `/academy` sections, from `src/content/academy.ts`. Anchors: `#programme`, `#welfare` (the consent checkbox links here) |
| `ApplicationSteps`, `ApplicantPrivacyNotice` | `components/academy/*` | The `/join` sections. Anchors: `#how-it-works`, `#privacy-notice` (the data consent checkbox links here) |
| `Pathway`, `RecruitmentCta` | `components/home/*` | Shared by the home, club and academy pages. Optional `id` for an anchor and `action` / `secondary` link, so a page never links to itself |
| `LeadStory`, `CompactStory`, `ArticleTile` | `components/news/article-cards.tsx` | Story cards shared by the homepage and `/news`, with `ArticleMeta` (category, date, reading time) and `ArticleCover` (a consented cover, or the crown on navy). Headings default to `h3`; pass `as` to change the level |
| `CategoryNav`, `NewsCategoryNav` | `components/news/category-nav.tsx` | "All news" plus every category with a live article, `aria-current` on the open one. Scrolls sideways on small screens |
| `Pagination` | `components/news/pagination.tsx` | Newer / Older links with numbered pages and gaps, `rel="prev"` and `rel="next"`. Page 1 is always the plain address (`/news`, `/news/category/<slug>`); `/page/1` redirects there and a page past the end is a 404 |
| `NewsGrid`, `NewsEmpty`, `NewsUnavailable` | `components/news/news-grid.tsx` | The three-column story grid, the "nothing published yet" panel (links to `#newsletter`) and the temporary notice when the database cannot be read |
| `ArticleHero`, `ArticleBody`, `ShareLinks` | `components/news/*` | The article page. The body is Markdown rendered by react-markdown: raw HTML is dropped, inline images are not rendered (photos come only from the media library, where consent is recorded) and a YouTube or Vimeo link alone on a line becomes a `VideoPlayer`. Sharing uses plain links (no third-party scripts), copy link, and the native share sheet where the browser has one |
| `VideoPlayer` | `components/media/video-player.tsx` | Click-to-load video: a poster and a link to the video's own page until pressed, then the player from youtube-nocookie.com or Vimeo with `dnt=1`. The Phase 10 CSP must allow `frame-src https://www.youtube-nocookie.com https://player.vimeo.com` and `img-src https://i.ytimg.com` |
| `PhotoGallery`, `Lightbox` | `components/media/*` | CSS-columns masonry (gallery pages) or an even 4:5 `grid` cropped at each photo's focal point, lazy-loaded. Every tile is a link to the full image; with JavaScript it opens the full-screen viewer (Radix dialog: arrow keys, Home / End, swipe, an announced counter, caption and credit). With `pageSize`, a "Show N more" button adds a page and moves focus to the first photo added; use it with `grid`, where added rows never reflow |
| `ClubPhotoLibrary` | `components/media/club-photo-library.tsx` | The "Club photography" section on `/media`: every photo in the manifest, with theme pills (Training, Games, Conditioning, Together, Portraits, from `features/media/club-library.ts`) and pages of 12. It is static, so it shows even when the database cannot, and leads the page until galleries are published. No captions: the alt text describes the action only |
| `GalleryCard`, `GalleryBrowser` | `components/media/*` | Gallery cards (cover, category, date, photo and video counts) and the `/media` grid. Category pills appear when galleries span more than one category; URL state `?category=` |
| `MediaConsentNote` | `components/media/media-consent-note.tsx` | "Published with permission" panel on every media page, linking to the contact form with the media topic chosen (`/contact?topic=media#contact-form`) for removal requests |
| `useCheckedForm` | `components/forms/use-checked-form.ts` | The shared client behaviour of every public form: `useActionState`, the browser-side check before sending, field and summary errors, and focus moved to the error summary or the confirmation. Destructure its result, so the React Compiler sees the refs apart from the values read during render |
| `FormSection`, `ReferenceCard`, `PrivacyNotice` | `components/forms/*` | A numbered form section; the navy reference box with a copy button shown on every confirmation; and the "How we use your information" section (`#privacy-notice`), filled from the notice copy for that form |
| `ContactForm`, `PartnershipForm`, `EnquiryReceived` | `features/enquiries/components/*` | The `/contact` and `/partnerships` forms, on the same pattern as `ApplicationForm`. CSS `:has()` shows a note for the chosen topic (with a link to `/join` or the partnership form), and hides the organisation and role fields for an individual partner, so both work without JavaScript. `ContactForm` reads `?topic=` in the browser (`useSearchParams`, in its own Suspense boundary), so the form itself is prerendered and a link that changes the topic keeps what was typed; without JavaScript no topic is chosen in advance |
| `PartnershipCase`, `PartnershipPillars`, `PartnerTypes`, `PartnershipOpportunities`, `PartnershipProcess` | `components/partnerships/*` | The `/partnerships` sections, from `src/content/partnerships.ts`. Anchors: `#why`, `#impact`, `#who`, `#opportunities`, `#process`; the form is `#enquire`. Under the steps, `PartnershipProcess` shows each confirmed sponsor's `SponsorCard` beside the dashed founding partners panel ("There is room for more partners"); with no sponsor listed, the panel takes the full width and says the space is kept for the club's first partners |
| `SponsorCard`, `SponsorSpotlight` | `components/partnerships/sponsor-card.tsx`, `components/home/sponsor-spotlight.tsx` | A confirmed sponsor from `src/content/sponsors.ts`: logo beside the name (the logo has empty alt text, since the name is written out), role, what it does for the club, its own description, services and a link to its site (`rel="noopener"`, so the sponsor sees referrals). The name is an `h3`. `SponsorSpotlight` is the home page's "Proudly supported by" section, just before the closing call to action; it renders nothing while no sponsor is listed. Logos live in `public/sponsors/`, and a test checks their size against the listing |
| `ContactRoutes`, `ContactReach`, `VenueMap` | `components/contact/*` | The `/contact` sections. `ContactRoutes` is a bento of stretched-link cards sending each kind of enquiry to its own form. `ContactReach` shows the email, phone, WhatsApp and social accounts from Admin, Settings, or a dashed "To be confirmed" panel for each. `VenueMap` appears only for a verified location and loads nothing from OpenStreetMap until asked (the Phase 10 CSP must allow `frame-src https://www.openstreetmap.org`). Anchors: `#help`, `#reach`, `#find-us`, `#contact-form` |

Page metadata comes from `pageMetadata({ title, description, path })` in
[`src/lib/seo.ts`](../src/lib/seo.ts), which sets the canonical URL, Open
Graph and Twitter fields together. A page's `openGraph` replaces the root
layout's rather than merging with it, so always use the helper.

Club copy lives in [`src/content/club.ts`](../src/content/club.ts). Wording
taken from the backstory is kept verbatim; anything restated (for example
the mission line) is marked in a comment for the club to confirm.

Slugs from the URL are checked with `isValidSlug()`
([`src/lib/slug.ts`](../src/lib/slug.ts)) before any database lookup; the
same pattern backs the `players` and `staff` slug CHECK constraints.
Free-text profile fields are rendered with `toParagraphs()` (blank lines
start a new paragraph), placeholders use `initials()` and hero titles built
from a name (a news category, a gallery) use `headlineLines()`, all in
[`src/lib/text.ts`](../src/lib/text.ts).

Dialogs, menus and tables are shadcn/ui (radix-nova) primitives themed
through the semantic tokens above. Public forms use the native controls in
`components/forms/form-controls.tsx` so they submit without JavaScript;
the admin area may use the shadcn form primitives.

Academy and application copy lives in
[`src/content/academy.ts`](../src/content/academy.ts). It states no age
group, schedule, fee, coaching qualification or facility the club has not
confirmed.

Partnership copy lives in
[`src/content/partnerships.ts`](../src/content/partnerships.ts) and contact
copy in [`src/content/contact.ts`](../src/content/contact.ts); the privacy
notices for both forms are in
[`src/content/enquiry-privacy.ts`](../src/content/enquiry-privacy.ts). They
name no sponsor, partner, package, price or response time the club has not
confirmed.

---

## 7. Content integrity in the UI

The design system includes rules about *what* may be shown:

- No invented players, results, sponsors, trophies or statistics. When the
  database has nothing published, show an `EmptyState`.
- Demonstration records (`is_demo = true`) are always visibly labelled with
  `DemoBadge`.
- Stock or training photography is never captioned as identifying a named
  Golden Queens player. The club photo library on `/media` carries no
  captions, names or dates; it shows the manifest's action-only alt text in
  the viewer and nothing else.
- The planned 4-3-3 model and the club's vision are presented as
  ambitions, not achievements. Each ambition card carries an "Ambition"
  label, and the 4-3-3 carries a "Planned playing model" pill.
- The club timeline shows only confirmed milestones. Apart from the
  founding, every entry comes from the database, and demonstration
  milestones show `DemoBadge`.
- The squad and technical team show only published profiles with recorded
  consent. Nothing is filled in for a missing field: an empty profile says
  "Profile in progress", and statistics appear only when they can be counted from
  published match results. Any page showing a demonstration profile is
  `noindex` (`withDemoRobots()` in `src/lib/seo.ts`).
- Staff roles and qualifications are shown exactly as the club enters them
  and are never inferred or embellished.
- Articles and galleries appear only once published and their publication
  time has passed. Covers, photos and videos appear only when the asset's
  `usage_consent_confirmed` is set. A byline is shown only as the editor
  typed it, otherwise "Golden Queens SC"; an admin's account name is never
  used. `NewsArticle` structured data is left out for demonstration
  articles, and pages that show demonstration articles or galleries are
  `noindex`.
- The one sponsor named on the site is Sunleon Router Enterprise, which built
  the website, as confirmed by the club in December 2026. The footer credits
  it ("Created by …, a proud sponsor of the club", from `siteConfig.credit`),
  and its `SponsorCard` (logo and details from `src/content/sponsors.ts`)
  appears on the home page and the partnerships page. Its description is its
  own wording, from its website. Add any other sponsor or logo only once the
  club confirms it.
- The partnerships page shows no partnership packages or prices. Contact
  details, social accounts and the map appear only once confirmed in Admin,
  Settings; until then each place shows a clearly labelled "To be
  confirmed" panel, never a sample address or number.

---

## 8. Copy style

Site copy is plain, specific and written in the club's own voice.

- **No em or en dashes** (the long and medium dashes) anywhere in `src`: pages,
  emails, metadata, comments or log lines. Use a comma, colon, full stop or
  parentheses instead. Use "to" for ranges ("1 to 12") and a colon for scores
  ("2 : 1"). `src/content/copy-style.test.ts` fails the test run if one
  returns.
- **Say what the section contains.** Prefer "Key dates so far" or "How
  players progress" to slogans, puns or fragment triplets ("Fast. Bold.
  Fearless.").
- **Avoid stock phrases** such as "unleash", "elevate", "journey" (outside
  the backstory's own words), "on its way", "explore", "the next chapter" and
  "more than just a club".
- **Backstory wording stays verbatim**, apart from punctuation. Do not
  paraphrase it into bigger claims.
- **Empty states say what is missing** ("No news published yet") rather
  than teasing what might come.
