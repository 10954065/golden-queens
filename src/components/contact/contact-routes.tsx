import Link from "next/link";
import { ArrowRight, Camera, Handshake, MessageCircle, UserPlus, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { contactRoutes, type ContactRoute, type ContactRouteKey } from "@/content/contact";

interface RouteStyle {
  icon: LucideIcon;
  /** Grid placement in the bento on large screens. */
  cell: string;
  card: string;
  iconWrap: string;
  body: string;
  link: string;
}

const ROUTE_STYLES: Record<ContactRouteKey, RouteStyle> = {
  joining: {
    icon: UserPlus,
    cell: "lg:col-span-7 lg:row-span-2",
    card: "surface-dark grain isolate min-h-80 bg-navy-950 text-ivory-50 lg:min-h-full",
    iconWrap: "bg-gold-400 text-navy-950",
    body: "text-navy-100",
    link: "text-gold-300",
  },
  partnership: {
    icon: Handshake,
    cell: "lg:col-span-5",
    card: "border border-gold-500/40 bg-gold-400/10 text-navy-950 hover:border-gold-500",
    iconWrap: "bg-navy-950 text-gold-300",
    body: "text-stone-600",
    link: "text-navy-950",
  },
  media: {
    icon: Camera,
    cell: "lg:col-span-5",
    card: "border border-navy-950/10 bg-white text-navy-950 hover:border-navy-950/30",
    iconWrap: "bg-ivory-100 text-gold-700",
    body: "text-stone-600",
    link: "text-navy-950",
  },
  general: {
    icon: MessageCircle,
    cell: "lg:col-span-12",
    card: "border border-navy-950/10 bg-white text-navy-950 hover:border-navy-950/30 lg:flex-row lg:items-center",
    iconWrap: "bg-ivory-100 text-gold-700",
    body: "text-stone-600",
    link: "text-navy-950 lg:ml-auto lg:shrink-0",
  },
};

function RouteCard({ route }: { route: ContactRoute }) {
  const style = ROUTE_STYLES[route.key];
  const Icon = style.icon;
  const isFeature = route.key === "joining";
  return (
    <div
      className={cn(
        "group relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-[4px] p-7 transition-[border-color,transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-gold-500 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-9",
        style.card,
      )}
    >
      {isFeature ? (
        <div aria-hidden className="absolute inset-0 -z-10">
          <ClubPhoto
            slug="portrait-joy"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="opacity-40 transition-transform duration-700 ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/75 to-navy-950/20" />
        </div>
      ) : null}

      <div className={cn("flex flex-col gap-6", route.key === "general" && "lg:flex-row lg:items-center lg:gap-8")}>
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", style.iconWrap)}>
          <Icon aria-hidden className="size-5" strokeWidth={1.8} />
        </span>
        <div>
          <h3
            className={cn(
              "font-display font-extrabold tracking-tight uppercase",
              isFeature ? "text-display-sm" : "text-xl",
            )}
          >
            {route.title}
          </h3>
          <p className={cn("mt-3 max-w-xl leading-relaxed", style.body)}>{route.body}</p>
        </div>
      </div>

      {/* The link covers the whole card, so the card is one large target. */}
      <Link
        href={route.href}
        className={cn(
          "inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] uppercase after:absolute after:inset-0 after:content-[''] focus-visible:outline-none",
          style.link,
        )}
      >
        {route.linkLabel}
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
        />
      </Link>
    </div>
  );
}

/** Sends each kind of enquiry to the place best suited to it. */
export function ContactRoutes() {
  return (
    <section id="help" aria-labelledby="help-heading" className="bg-ivory-50 py-section">
      <div className="container-site">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-gold-700">Where to start</p>
            <h2 id="help-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              How can we <span className="text-crimson-600">help?</span>
            </h2>
          </div>
          <p className="text-lead text-stone-600 lg:col-span-5">
            Some enquiries have a form of their own, with room for the details the club needs. Everything else can
            come through the contact form on this page.
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 lg:grid-cols-12">
          {contactRoutes.map((route, index) => (
            <Reveal key={route.key} as="li" delay={index * 0.06} className={ROUTE_STYLES[route.key].cell}>
              <RouteCard route={route} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
