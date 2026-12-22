"use client";

import { useSyncExternalStore } from "react";
import { Link2, Mail, Share2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { SocialIcon } from "@/components/layout/social-icons";
import { shareLinks, type ShareTarget } from "@/features/news/presentation";

const buttonClass =
  "inline-flex size-10 items-center justify-center rounded-full lg:size-9 border border-navy-950/15 text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-ivory-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500";

function ShareIcon({ target }: { target: ShareTarget }) {
  if (target === "email") return <Mail aria-hidden className="size-4" />;
  return <SocialIcon aria-hidden platform={target} className="size-4" />;
}

const noSubscription = () => () => {};

/**
 * Share an article: plain links to each service (nothing from them loads until
 * a visitor chooses one), copying the address, and the device's own share
 * sheet where the browser offers one.
 */
export function ShareLinks({ url, title, className }: { url: string; title: string; className?: string }) {
  const canShareNatively = useSyncExternalStore(
    noSubscription,
    () => typeof navigator.share === "function",
    () => false,
  );

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("The link couldn't be copied. Copy it from the address bar instead.");
    }
  }

  async function shareNatively() {
    try {
      await navigator.share({ title, url });
    } catch (error) {
      // Closing the share sheet rejects with AbortError: nothing to report.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error("Sharing isn't available right now.");
      }
    }
  }

  return (
    <div className={className}>
      <p className="eyebrow text-stone-500">Share this story</p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {canShareNatively ? (
          <li>
            <button type="button" onClick={shareNatively} className={cn(buttonClass, "border-navy-950 bg-navy-950 text-ivory-50")}>
              <Share2 aria-hidden className="size-4" />
              <span className="sr-only">Share using your device</span>
            </button>
          </li>
        ) : null}
        {shareLinks(url, title).map((link) => (
          <li key={link.key}>
            <a
              href={link.href}
              target={link.key === "email" ? undefined : "_blank"}
              rel="noopener noreferrer"
              className={buttonClass}
            >
              <ShareIcon target={link.key} />
              <span className="sr-only">
                {link.key === "email" ? "Share by email" : `Share on ${link.label} (opens in a new tab)`}
              </span>
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copyLink} className={buttonClass}>
            <Link2 aria-hidden className="size-4" />
            <span className="sr-only">Copy the link to this story</span>
          </button>
        </li>
      </ul>
    </div>
  );
}
