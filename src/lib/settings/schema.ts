import { z } from "zod";
import { FIELD_LIMITS, normalisePhone } from "@/lib/forms/fields";

/**
 * Club details that are not in the backstory and so live in `site_settings`,
 * where the club confirms them (Admin, Settings): contact details, official
 * social accounts and the verified pitch location. Every value is validated
 * here on read (and on write, from the admin area); anything that fails is
 * treated as not set, so an unconfirmed or mistyped value is never published.
 */

export const SETTING_KEYS = { contact: "contact", social: "social", location: "location" } as const;
export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS];
export const PUBLIC_SETTING_KEYS: readonly SettingKey[] = Object.values(SETTING_KEYS);

/* ---------- Contact details ---------- */

export interface PhoneLink {
  /** As the club typed it, for display. */
  display: string;
  href: string;
}

export interface ContactDetails {
  email: string | null;
  phone: PhoneLink | null;
  /** A WhatsApp number, linked through wa.me. */
  whatsapp: PhoneLink | null;
}

export const NO_CONTACT_DETAILS: ContactDetails = { email: null, phone: null, whatsapp: null };

const displayPhone = z
  .string()
  .trim()
  .max(FIELD_LIMITS.phone)
  .refine((value) => normalisePhone(value) !== null, { error: "Enter a phone number with 9 to 15 digits." });

export const contactSettingsSchema = z.object({
  email: z.email().max(FIELD_LIMITS.email).nullish(),
  phone: displayPhone.nullish(),
  whatsapp: displayPhone.nullish(),
});

export function toContactDetails(value: z.output<typeof contactSettingsSchema>): ContactDetails {
  const phone = value.phone ? normalisePhone(value.phone) : null;
  const whatsapp = value.whatsapp ? normalisePhone(value.whatsapp) : null;
  return {
    email: value.email?.toLowerCase() ?? null,
    phone: value.phone && phone ? { display: value.phone, href: `tel:${phone}` } : null,
    whatsapp:
      value.whatsapp && whatsapp ? { display: value.whatsapp, href: `https://wa.me/${whatsapp.replace(/^\+/, "")}` } : null,
  };
}

/* ---------- Social accounts ---------- */

export const SOCIAL_PLATFORMS = ["instagram", "facebook", "x", "tiktok", "youtube", "linkedin", "whatsapp"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/** Hosts each platform's links may use (subdomains such as m.facebook.com included). */
const PLATFORM_HOSTS: Record<SocialPlatform, readonly string[]> = {
  instagram: ["instagram.com"],
  facebook: ["facebook.com", "fb.com"],
  x: ["x.com", "twitter.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com", "youtu.be"],
  linkedin: ["linkedin.com"],
  whatsapp: ["wa.me", "whatsapp.com"],
};

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

/** True when the link is https and on the platform's own domain, so a link can never point elsewhere. */
export function isPlatformUrl(platform: SocialPlatform, url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    return PLATFORM_HOSTS[platform].some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

export const socialLinkSchema = z
  .object({ platform: z.enum(SOCIAL_PLATFORMS), url: z.string().trim().max(FIELD_LIMITS.url) })
  .refine((link) => isPlatformUrl(link.platform, link.url), {
    error: "Use the https link to the club's own page on that platform.",
    path: ["url"],
  });

/** Valid links in the order given, one per platform; anything else is dropped. */
export function toSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<SocialPlatform>();
  return value.flatMap((entry) => {
    const parsed = socialLinkSchema.safeParse(entry);
    if (!parsed.success || seen.has(parsed.data.platform)) return [];
    seen.add(parsed.data.platform);
    return [{ platform: parsed.data.platform, url: new URL(parsed.data.url).toString() }];
  });
}

/* ---------- Verified location ---------- */

/** Ghana's extent, generously: catches swapped or mistyped coordinates. */
const GHANA = { minLatitude: 4.5, maxLatitude: 11.5, minLongitude: -3.5, maxLongitude: 1.5 } as const;
const MAX_DIRECTIONS_LENGTH = 400;

export const locationSettingsSchema = z.object({
  /** Set only once someone from the club has checked the pin on a map. */
  verified: z.literal(true),
  latitude: z.number().min(GHANA.minLatitude).max(GHANA.maxLatitude),
  longitude: z.number().min(GHANA.minLongitude).max(GHANA.maxLongitude),
  directions: z.string().trim().max(MAX_DIRECTIONS_LENGTH).nullish(),
});

export interface VerifiedLocation {
  latitude: number;
  longitude: number;
  directions: string | null;
}

/** Roughly 400 m either side of the pin. */
const MAP_SPAN_DEGREES = 0.004;
const MAP_ZOOM = 17;

export interface MapLinks {
  /** OpenStreetMap's embeddable view, loaded only when a visitor asks for the map. */
  embed: string;
  openStreetMap: string;
  googleMaps: string;
}

export function mapLinks({ latitude, longitude }: Pick<VerifiedLocation, "latitude" | "longitude">): MapLinks {
  const lat = latitude.toFixed(6);
  const lon = longitude.toFixed(6);
  const bbox = [
    longitude - MAP_SPAN_DEGREES,
    latitude - MAP_SPAN_DEGREES,
    longitude + MAP_SPAN_DEGREES,
    latitude + MAP_SPAN_DEGREES,
  ]
    .map((value) => value.toFixed(6))
    .join(",");
  return {
    embed: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`,
    openStreetMap: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${MAP_ZOOM}/${lat}/${lon}`,
    googleMaps: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`,
  };
}

/* ---------- Reading every public setting ---------- */

export interface PublicSettings {
  contact: ContactDetails;
  socials: SocialLink[];
  location: VerifiedLocation | null;
}

export const NO_PUBLIC_SETTINGS: PublicSettings = { contact: NO_CONTACT_DETAILS, socials: [], location: null };

export interface ParsedPublicSettings {
  settings: PublicSettings;
  /** Keys whose stored value failed validation and was ignored, for the server log. */
  invalid: SettingKey[];
}

export function parsePublicSettings(rows: readonly { key: string; value: unknown }[]): ParsedPublicSettings {
  const stored = new Map(rows.map((row) => [row.key, row.value]));
  const invalid: SettingKey[] = [];

  let contact = NO_CONTACT_DETAILS;
  if (stored.has(SETTING_KEYS.contact)) {
    const parsed = contactSettingsSchema.safeParse(stored.get(SETTING_KEYS.contact));
    if (parsed.success) contact = toContactDetails(parsed.data);
    else invalid.push(SETTING_KEYS.contact);
  }

  const socialValue = stored.get(SETTING_KEYS.social);
  const socials = toSocialLinks(socialValue);
  if (Array.isArray(socialValue) && socials.length < socialValue.length) invalid.push(SETTING_KEYS.social);
  else if (socialValue !== undefined && !Array.isArray(socialValue)) invalid.push(SETTING_KEYS.social);

  let location: VerifiedLocation | null = null;
  if (stored.has(SETTING_KEYS.location)) {
    const parsed = locationSettingsSchema.safeParse(stored.get(SETTING_KEYS.location));
    if (parsed.success) {
      const { latitude, longitude, directions } = parsed.data;
      location = { latitude, longitude, directions: directions || null };
    } else {
      invalid.push(SETTING_KEYS.location);
    }
  }

  return { settings: { contact, socials, location }, invalid };
}
