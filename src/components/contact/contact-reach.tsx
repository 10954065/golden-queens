import { Suspense, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "cn";
import { SocialIcon, socialLabels } from "@/components/layout/social-icons";
import { Reveal } from "@/components/motion/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { contactPlaceholders } from "@/content/contact";
import { getPublicSettings } from "@/lib/settings/queries";
import { mapLinks, type ContactDetails } from "@/lib/settings/schema";
import { VenueMap } from "./venue-map";

const subheadingClass = "font-display text-sm font-bold tracking-[0.12em] text-navy-950 uppercase";

/** A clearly identified gap, shown until the club confirms the detail in Admin, Settings. */
function ToBeConfirmed({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 rounded-[4px] border-2 border-dashed border-gold-500/60 bg-ivory-50 p-6">
      <p className="eyebrow text-[0.62rem] text-gold-700">To be confirmed</p>
      <div className="mt-2 leading-relaxed text-stone-600">{children}</div>
    </div>
  );
}

interface DetailItem {
  key: string;
  label: string;
  value: string;
  href: string;
  isExternal: boolean;
  icon: ReactNode;
}

const detailIconClass = "size-[18px]";

function detailItems(contact: ContactDetails): DetailItem[] {
  const items: (DetailItem | null)[] = [
    contact.email
      ? {
          key: "email",
          label: "Email",
          value: contact.email,
          href: `mailto:${contact.email}`,
          isExternal: false,
          icon: <Mail aria-hidden className={detailIconClass} strokeWidth={1.8} />,
        }
      : null,
    contact.phone
      ? {
          key: "phone",
          label: "Phone",
          value: contact.phone.display,
          href: contact.phone.href,
          isExternal: false,
          icon: <Phone aria-hidden className={detailIconClass} strokeWidth={1.8} />,
        }
      : null,
    contact.whatsapp
      ? {
          key: "whatsapp",
          label: "WhatsApp",
          value: contact.whatsapp.display,
          href: contact.whatsapp.href,
          isExternal: true,
          icon: <SocialIcon platform="whatsapp" className={detailIconClass} />,
        }
      : null,
  ];
  return items.filter((item): item is DetailItem => item !== null);
}

/** The club's confirmed email, phone and social accounts, or a placeholder for each. */
async function ClubContactDetails() {
  const { contact, socials } = await getPublicSettings();
  const items = detailItems(contact);

  return (
    <>
      <h3 className={cn(subheadingClass, "mt-10")}>Direct contact</h3>
      {items.length ? (
        <ul className="mt-5 divide-y divide-navy-950/10 border-y border-navy-950/10">
          {items.map((item) => (
            <li key={item.key}>
              <a
                href={item.href}
                {...(item.isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ivory-100 text-gold-700">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span className="eyebrow block text-[0.62rem] text-stone-500">{item.label}</span>
                  <span className="mt-1 block font-display text-lg font-bold break-all text-navy-950 transition-colors group-hover:text-crimson-600">
                    {item.value}
                  </span>
                </span>
                {item.isExternal ? (
                  <>
                    <ArrowUpRight aria-hidden className="ml-auto size-4 shrink-0 text-gold-700" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </>
                ) : (
                  <ArrowRight
                    aria-hidden
                    className="ml-auto size-4 shrink-0 text-gold-700 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <ToBeConfirmed>
          <p>{contactPlaceholders.details}</p>
          <a
            href="#contact-form"
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase underline decoration-gold-500 underline-offset-4 hover:decoration-2"
          >
            Go to the contact form
            <ArrowRight aria-hidden className="size-3.5" />
          </a>
        </ToBeConfirmed>
      )}

      <h3 className={cn(subheadingClass, "mt-12")}>Social media</h3>
      {socials.length ? (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Golden Queens on social media">
          {socials.map((social) => (
            <li key={social.url}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-navy-950/15 bg-white px-4 font-display text-xs font-semibold tracking-[0.12em] text-navy-950 uppercase transition-colors hover:border-gold-500 hover:bg-gold-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
              >
                <SocialIcon platform={social.platform} className="size-4 text-gold-700" />
                {socialLabels[social.platform]}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <ToBeConfirmed>
          <p>{contactPlaceholders.socials}</p>
        </ToBeConfirmed>
      )}
    </>
  );
}

function ContactDetailsSkeleton() {
  return (
    <div aria-hidden className="mt-10 space-y-4">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-24" />
      <Skeleton className="mt-12 h-4 w-28" />
      <Skeleton className="h-16" />
    </div>
  );
}

const mapFrameClass = "relative aspect-[4/3] overflow-hidden rounded-[4px] sm:aspect-[16/10]";

/** Until the club verifies the ground's exact position, there is no map to show. */
function MapToFollow() {
  return (
    <div
      className={cn(
        mapFrameClass,
        "surface-dark grain flex flex-col items-center justify-center gap-4 bg-navy-950 p-6 text-center text-ivory-50",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[2.5rem_2.5rem]"
      />
      <span className="relative flex size-16 items-center justify-center rounded-full border-2 border-dashed border-gold-400/70 text-gold-300">
        <MapPin aria-hidden className="size-7" strokeWidth={1.6} />
      </span>
      <p className="relative eyebrow text-[0.65rem] text-gold-300">To be confirmed</p>
      <p className="relative max-w-sm leading-relaxed text-navy-100">{contactPlaceholders.map}</p>
    </div>
  );
}

/** The map, once the club has verified the ground's location. */
async function ClubLocation() {
  const { location } = await getPublicSettings();
  if (!location) return <MapToFollow />;
  return (
    <>
      <VenueMap links={mapLinks(location)} venue={siteConfig.location.venue} />
      {location.directions ? (
        <div className="mt-8">
          <h4 className={subheadingClass}>Getting there</h4>
          <p className="mt-3 max-w-2xl leading-relaxed whitespace-pre-line text-stone-600">{location.directions}</p>
        </div>
      ) : null}
    </>
  );
}

/** Contact details and social accounts beside the club's home ground. */
export function ContactReach() {
  return (
    <section id="reach" aria-labelledby="reach-heading" className="bg-white py-section">
      <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-gold-700">Contact details</p>
            <h2 id="reach-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              Reach the <span className="text-crimson-600">club</span>
            </h2>
          </Reveal>
          <Suspense fallback={<ContactDetailsSkeleton />}>
            <ClubContactDetails />
          </Suspense>
        </div>

        <div id="find-us" className="lg:col-span-7">
          <Reveal delay={0.08}>
            <p className="eyebrow text-gold-700">Home ground</p>
            <h3 className="mt-5 font-display text-display-sm font-extrabold text-navy-950 uppercase">Find us</h3>
            <address className="mt-4 flex gap-3 text-lg leading-relaxed text-stone-600 not-italic">
              <MapPin aria-hidden className="mt-1.5 size-5 shrink-0 text-gold-700" />
              <span>
                <span className="font-semibold text-navy-950">{siteConfig.location.venue}</span>
                <br />
                {siteConfig.location.region}, {siteConfig.location.country}
              </span>
            </address>
          </Reveal>
          <div className="mt-8">
            <Suspense fallback={<Skeleton aria-hidden className={mapFrameClass} />}>
              <ClubLocation />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
