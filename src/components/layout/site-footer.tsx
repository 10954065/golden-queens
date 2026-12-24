import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cacheLife } from "next/cache";
import { MapPin, Mail, Phone } from "lucide-react";
import { footerNav, legalNav } from "@/config/navigation";
import { siteConfig, locationLabel } from "@/config/site";
import { Crest } from "@/components/brand/crest";
import { CrownMark } from "@/components/brand/crown-mark";
import { getPublicSettings } from "@/lib/settings/queries";
import { SocialIcon, socialLabels } from "./social-icons";

type SiteFooterProps = {
  /** Newsletter sign-up slot (rendered by the site layout). */
  newsletter?: ReactNode;
};

const footerContactLinkClass = "link-underline hover:text-ivory-50";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** The club's official accounts, once confirmed in Admin, Settings. */
async function FooterSocials() {
  const { socials } = await getPublicSettings();
  if (!socials.length) return null;
  return (
    <ul className="mt-8 flex flex-wrap gap-2" aria-label="Golden Queens on social media">
      {socials.map((social) => (
        <li key={social.url}>
          <a
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${socialLabels[social.platform]} (opens in a new tab)`}
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-ivory-50/80 transition-colors hover:border-gold-400 hover:text-gold-300"
          >
            <SocialIcon platform={social.platform} className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Email, phone and WhatsApp, each shown only once confirmed in Admin, Settings. */
async function FooterContactItems() {
  const { contact } = await getPublicSettings();
  return (
    <>
      {contact.email ? (
        <li className="flex gap-3">
          <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-400" />
          <a href={`mailto:${contact.email}`} className={`${footerContactLinkClass} break-all`}>
            {contact.email}
          </a>
        </li>
      ) : null}
      {contact.phone ? (
        <li className="flex gap-3">
          <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-400" />
          <a href={contact.phone.href} className={footerContactLinkClass}>
            {contact.phone.display}
          </a>
        </li>
      ) : null}
      {contact.whatsapp ? (
        <li className="flex gap-3">
          <SocialIcon platform="whatsapp" className="mt-0.5 size-4 shrink-0 text-gold-400" />
          <a href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" className={footerContactLinkClass}>
            WhatsApp {contact.whatsapp.display}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ) : null}
    </>
  );
}

export function SiteFooter({ newsletter }: SiteFooterProps) {
  return (
    <footer className="surface-dark grain relative overflow-hidden bg-navy-950 text-ivory-50">
      {/* Signature motto band */}
      <div className="relative z-10 border-b border-white/10">
        <div className="container-wide flex flex-col gap-10 py-section-sm lg:flex-row lg:items-end lg:justify-between">
          {/* Outline uses paint-order so the navy fill hides the overlapping
              contours of the variable font that a bare text-stroke would show. */}
          <p className="font-display text-display-xl font-extrabold uppercase">
            <span className="block">Stronger!</span>
            <span className="block text-navy-950 [paint-order:stroke_fill] [-webkit-text-stroke:2px_var(--color-gold-400)] md:[-webkit-text-stroke:3px_var(--color-gold-400)]">
              Together!
            </span>
          </p>
          <div className="max-w-md lg:pb-3">{newsletter}</div>
        </div>
      </div>

      <div className="relative z-10 container-wide grid gap-14 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-4" aria-label="Golden Queens Sporting Club home page">
            <Crest size={72} decorative />
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-extrabold tracking-[0.06em] uppercase">Golden Queens</span>
              <span className="mt-1.5 font-display text-[0.65rem] tracking-[0.34em] text-ivory-50/60 uppercase">
                Sporting Club · Est. {siteConfig.founded}
              </span>
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-navy-200">
            A grassroots women&apos;s football club developing confident footballers and well-rounded young
            women in Greater Accra, Ghana.
          </p>
          <Suspense fallback={null}>
            <FooterSocials />
          </Suspense>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-5">
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="eyebrow text-gold-300">{group.title}</h2>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="link-underline text-sm text-ivory-50/80 hover:text-ivory-50">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="lg:col-span-3">
          <h2 className="eyebrow text-gold-300">Find us</h2>
          <ul className="mt-5 space-y-4 text-sm text-ivory-50/80">
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-400" />
              <span>{locationLabel}</span>
            </li>
            <Suspense fallback={null}>
              <FooterContactItems />
            </Suspense>
          </ul>
          <Link
            href="/contact"
            className="mt-6 inline-flex font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
          >
            Contact the club →
          </Link>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="container-wide flex flex-col gap-4 py-6 text-xs text-ivory-50/55 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2">
            <CrownMark className="h-3 w-4 text-gold-400" />
            © <CopyrightYear /> {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-ivory-50">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* The site credit has a row of its own, centred under the copyright and legal links. */}
        <div className="border-t border-white/10">
          <p className="container-wide py-5 text-center text-xs text-balance text-ivory-50/55">
            Created by{" "}
            {/* "noopener" without "noreferrer", so the sponsor can see visits that come from the club. */}
            <a
              href={siteConfig.credit.url}
              target="_blank"
              rel="noopener"
              className="link-underline font-semibold text-gold-300 hover:text-gold-200"
            >
              {siteConfig.credit.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            , a proud sponsor of the club.
          </p>
        </div>
      </div>
    </footer>
  );
}
