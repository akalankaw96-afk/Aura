"use client";

import React, { useId } from "react";
import Link from "next/link";
import { ArrowRight2, CallCalling, Clock, Headphone, MessageText1, Messages2, Sms } from "iconsax-react";
import { cn } from "@/lib/cn";
import { CopyButton, useCopy } from "@/components/ui/CopyButton";
import { SUPPORT } from "@/content/support";

const ICONS = { email: Sms, whatsapp: Messages2, hotline: CallCalling };

export type SupportChannel = (typeof SUPPORT.channels)[number];

/**
 * "Talk to our team" — wine card with the gold headset: Email · WhatsApp · Hotline (tap to open, Copy button),
 * hours and reply time, all from `content/support.ts`. Used on /support and on the Home FAQ (QA Issue 4), so the
 * contact details and hours are the same everywhere.
 * `channels` come from a server page: the WhatsApp / hotline numbers are server-only environment variables.
 */
export interface SupportContactCardProps {
  channels: readonly SupportChannel[];
  eyebrow?: string;
  title?: string;
  /** a line under the title (Home FAQ) */
  text?: string;
  /** "Quick help" links (support page) */
  showQuickLinks?: boolean;
  /** shown at the bottom (e.g. the Home FAQ's "Contact support" button) */
  footer?: React.ReactNode;
  className?: string;
}

export function SupportContactCard({ channels, eyebrow = "Get in touch", title = "Talk to our team", text, showQuickLinks, footer, className }: SupportContactCardProps) {
  const { copied, copy } = useCopy();
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "relative isolate flex flex-col gap-5 overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--rose-950)_0%,var(--rose-900)_55%,var(--rose-800)_100%)] p-5 text-white shadow-xl ring-1 ring-inset ring-[rgba(255,255,255,0.08)] sm:p-6",
        className,
      )}
    >
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full border-[26px] border-[rgba(255,255,255,0.08)]" />
      <Headphone aria-hidden size={120} color="currentColor" className="pointer-events-none absolute -bottom-6 right-2 -z-10 text-white opacity-10" />

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--gold-300),var(--gold-500))] text-gold-900 shadow-md">
          <Headphone size={22} color="currentColor" variant="Bold" />
        </span>
        <div className="min-w-0">
          <p className="text-overline uppercase text-[rgba(255,255,255,0.8)]">{eyebrow}</p>
          <h2 id={titleId} className="text-h5">
            {title}
          </h2>
        </div>
      </div>
      {text && <p className="-mt-1 text-body-md text-[rgba(255,255,255,0.88)]">{text}</p>}

      <ul className="flex flex-col gap-3">
        {channels.map(({ id, title: label, contact, href }) => {
          const Icon = ICONS[id];
          const external = id === "whatsapp";
          return (
            <li
              key={id}
              className="flex items-center gap-3 rounded-lg bg-[rgba(255,255,255,0.07)] px-3 py-3 ring-1 ring-inset ring-[rgba(255,255,255,0.12)] backdrop-blur-[6px] transition-colors hover:bg-[rgba(255,255,255,0.11)]"
            >
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[rgba(255,255,255,0.14)]">
                <Icon size={20} color="currentColor" />
              </span>
              {href ? (
                <a
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="min-w-0 flex-1 rounded-md focus-visible:outline-none focus-visible:shadow-ring-brand"
                >
                  <span className="block text-label-sm text-[rgba(255,255,255,0.75)]">{label}</span>
                  <span className="block break-words text-label-lg">{contact}</span>
                </a>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="text-label-sm text-[rgba(255,255,255,0.75)]">{label}</p>
                  <p className="text-body-sm text-[rgba(255,255,255,0.7)]">Not available yet</p>
                </div>
              )}
              {href && <CopyButton onBrand done={copied === id} onClick={() => void copy(id, contact, label === "Email" ? "Email address" : `${label} number`)} label={label.toLowerCase()} />}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 border-t border-[rgba(255,255,255,0.14)] pt-4 text-body-sm text-[rgba(255,255,255,0.88)]">
        <p className="flex items-center gap-2.5">
          <Clock size={18} color="currentColor" className="shrink-0" /> {SUPPORT.hours}
        </p>
        <p className="flex items-center gap-2.5">
          <MessageText1 size={18} color="currentColor" className="shrink-0" /> {SUPPORT.replyTime}
        </p>
      </div>

      {showQuickLinks && (
        <nav aria-label="Quick help" className="flex flex-col gap-1 rounded-lg bg-[rgba(255,255,255,0.07)] p-2 ring-1 ring-inset ring-[rgba(255,255,255,0.12)]">
          <p className="px-2 pb-1 pt-1 text-label-sm text-[rgba(255,255,255,0.75)]">Quick help</p>
          {SUPPORT.quickLinks.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center justify-between rounded-md px-2 py-2 text-label-md transition-colors hover:bg-[rgba(255,255,255,0.1)]">
              {l.label}
              <ArrowRight2 size={16} color="currentColor" />
            </Link>
          ))}
        </nav>
      )}

      {footer}
    </section>
  );
}
