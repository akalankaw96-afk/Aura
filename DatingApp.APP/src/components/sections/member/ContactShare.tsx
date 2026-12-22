"use client";

import React, { useState } from "react";
import { ArrowDown2, Call, CallCalling, Clock, CloseCircle, ShieldTick, TickCircle, Whatsapp } from "iconsax-react";
import { Button } from "@/components/ui/Button";
import { CopyButton, useCopy } from "@/components/ui/CopyButton";
import { cn } from "@/lib/cn";

/**
 * Share contact details — mutual consent (docs/UI_UX_GUIDELINES.md; QA Issues 5, 6, 9 — 2026-12-22).
 *  1. "Share contact" in the chat header → a short confirm (what is shared) → request sent. While it waits the
 *     button says "Request sent" and is disabled (the server also refuses a second request).
 *  2. The requester sees a small "Contact request sent" item in the chat, at the time it was sent, with
 *     Cancel request (also in the ⋯ menu). It scrolls with the messages and later turns into a grey
 *     "Request cancelled / declined" line or a green "Contact details shared" line.
 *  3. The other member sees a small bar under the chat header: Not now · Accept; tap to read what is shared.
 *  4. Accepted → a green bar in the same place for both members; tap for the number, Copy, Call and WhatsApp.
 * Only mobile/WhatsApp numbers are exchanged — never e-mail or address.
 */
export type ContactShareStatus = "none" | "sent" | "received" | "accepted" | "declined-by-them" | "declined-by-me";
/** what became of one request in the chat */
export type ShareOutcome = "pending" | "cancelled" | "declined" | "accepted";

const wa = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;
const tel = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
const firstName = (name: string) => name.split(" ")[0] || name;
const timeOf = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "");

export const SHARE_PRIVACY_NOTE = "Only mobile and WhatsApp numbers are shared, never your email or address.";

/* ── Chat header action ─────────────────────────────────────────── */
export function ContactShareHeaderAction({
  status,
  phone,
  onRequest,
  onRespond,
}: {
  status: ContactShareStatus;
  phone: string;
  onRequest: () => void;
  /** opens the contact bar under the header */
  onRespond: () => void;
}) {
  if (status === "accepted") {
    return (
      <div className="hidden items-center gap-2 rounded-full bg-success-bg py-1 pl-3 pr-1 text-label-sm text-success-fg md:flex">
        <TickCircle size={16} color="currentColor" variant="Bold" />
        <span className="whitespace-nowrap">{phone}</span>
        <a
          href={wa(phone)}
          target="_blank"
          rel="noreferrer"
          aria-label={`WhatsApp ${phone}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-card text-success-fg transition-colors hover:bg-success-fg hover:text-ink-on-brand focus-visible:outline-none focus-visible:shadow-ring-brand"
        >
          <Whatsapp size={16} color="currentColor" variant="Bold" />
        </a>
      </div>
    );
  }
  if (status === "sent") {
    return (
      <Button variant="outline" size="sm" disabled className="hidden md:inline-flex" leftIcon={<Clock size={16} color="currentColor" />}>
        Request sent
      </Button>
    );
  }
  if (status === "received") {
    return (
      <Button size="sm" className="hidden md:inline-flex" onClick={onRespond} leftIcon={<CallCalling size={16} color="currentColor" />}>
        Respond to request
      </Button>
    );
  }
  return (
    <Button variant="outline" size="sm" className="hidden md:inline-flex" onClick={onRequest} leftIcon={<CallCalling size={16} color="currentColor" />}>
      Share contact
    </Button>
  );
}

/** Label for the compact (⋯) menu on small screens */
export function contactShareMenuLabel(status: ContactShareStatus, phone: string) {
  switch (status) {
    case "accepted":
      return `WhatsApp ${phone}`;
    case "sent":
      return "Contact request sent";
    case "received":
      return "Respond to contact request";
    default:
      return "Share contact details";
  }
}

/* ── Small item in the chat timeline (QA Issue 6) ───────────────── */
export function ContactShareEventLine({
  mine,
  outcome,
  name,
  sentAt,
  onCancel,
  onRespond,
}: Readonly<{
  /** I sent the request */
  mine: boolean;
  outcome: ShareOutcome;
  name: string;
  sentAt?: string;
  onCancel: () => void;
  onRespond: () => void;
}>) {
  const first = firstName(name);
  const time = timeOf(sentAt);

  if (outcome === "pending") {
    return (
      <div role="status" className="mx-auto flex w-fit max-w-full animate-pop-in items-center gap-2.5 rounded-2xl border border-line bg-surface-card py-1.5 pl-1.5 pr-3 shadow-xs">
        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-icon-brand">
          <Clock size={16} color="currentColor" />
        </span>
        <p className="min-w-0 text-body-sm text-ink">
          {mine ? `Contact request sent to ${first}` : `${first} asked to share contacts`}
          {time && <span className="whitespace-nowrap text-ink-tertiary"> · {time}</span>}
        </p>
        <button
          type="button"
          onClick={mine ? onCancel : onRespond}
          className="shrink-0 rounded-full px-1 text-label-sm text-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-ring-brand"
        >
          {mine ? "Cancel request" : "Respond"}
        </button>
      </div>
    );
  }

  const text =
    outcome === "accepted"
      ? "Contact details shared"
      : outcome === "cancelled"
        ? mine
          ? "Request cancelled"
          : `${first} cancelled the request`
        : mine
          ? "Request declined"
          : "You declined the request";
  return (
    <p
      className={cn(
        "mx-auto flex w-fit max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-caption",
        outcome === "accepted" ? "bg-success-bg text-success-fg" : "bg-surface-subtle text-ink-tertiary",
      )}
    >
      {outcome === "accepted" ? <TickCircle size={14} color="currentColor" variant="Bold" /> : <CloseCircle size={14} color="currentColor" />}
      {text}
      {time && <span className="opacity-80">· {time}</span>}
    </p>
  );
}

/* ── Small bar under the chat header (QA Issue 9) ───────────────── */
export function ContactShareBar({
  status,
  name,
  partnerPhone,
  myPhone,
  open,
  onToggle,
  onAccept,
  onDecline,
}: Readonly<{
  status: ContactShareStatus;
  name: string;
  partnerPhone: string;
  myPhone: string;
  open: boolean;
  onToggle: () => void;
  onAccept: () => void;
  onDecline: () => void;
}>) {
  const { copied, copy } = useCopy();
  const [busy, setBusy] = useState(false);
  if (status !== "received" && status !== "accepted") return null;
  const first = firstName(name);
  const accepted = status === "accepted";
  const panelId = `contact-bar-${accepted ? "shared" : "request"}`;

  const run = async (fn: () => void | Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shrink-0 border-b border-line px-2 py-2 sm:px-6">
      <div className={cn("animate-pop-in rounded-lg ring-1 ring-inset", accepted ? "bg-success-bg ring-success-fg/30" : "bg-brand-subtle ring-brand/30")}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 py-1.5 pl-2 pr-1.5">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={panelId}
            // phones: the text gets the whole first line, the buttons go under it
            className="flex min-h-9 min-w-0 flex-1 basis-full items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:shadow-ring-brand sm:basis-0"
          >
            <span aria-hidden className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-card", accepted ? "text-success-fg" : "text-icon-brand")}>
              {accepted ? <TickCircle size={18} color="currentColor" variant="Bold" /> : <CallCalling size={18} color="currentColor" />}
            </span>
            <span className={cn("min-w-0 truncate text-label-md", accepted ? "text-success-fg" : "text-ink")}>
              {accepted ? "Contact details shared" : `${first} wants to share contacts`}
            </span>
            <ArrowDown2 size={16} color="currentColor" className={cn("shrink-0 text-ink-tertiary transition-transform duration-200", open && "rotate-180")} />
          </button>
          {!accepted && (
            <div className="ml-auto flex shrink-0 gap-2">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => void run(onDecline)}>
                Not now
              </Button>
              <Button size="sm" loading={busy} onClick={() => void run(onAccept)} leftIcon={<TickCircle size={16} color="currentColor" />}>
                Accept
              </Button>
            </div>
          )}
        </div>

        {open && (
          <div id={panelId} className="animate-fade-up border-t border-line/60 px-3 pb-3 pt-2.5">
            {accepted ? (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-card px-3 py-2.5">
                  <div className="min-w-0 flex-1 basis-full sm:basis-0">
                    <p className="text-caption text-ink-tertiary">{first}’s mobile &amp; WhatsApp</p>
                    <p className="whitespace-nowrap text-label-lg text-ink">{partnerPhone || "Shown once it loads"}</p>
                  </div>
                  {partnerPhone && (
                    <div className="flex items-center gap-2 sm:ml-auto">
                      <CopyButton done={copied === "phone"} onClick={() => void copy("phone", partnerPhone, "Number")} label="number" />
                      <a
                        href={tel(partnerPhone)}
                        aria-label={`Call ${first}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:shadow-ring-brand"
                      >
                        <Call size={18} color="currentColor" />
                      </a>
                      <a
                        href={wa(partnerPhone)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-9 items-center gap-1.5 rounded-full bg-success-fg px-3.5 text-button-sm text-ink-on-brand transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:shadow-ring-brand"
                      >
                        <Whatsapp size={16} color="currentColor" variant="Bold" /> WhatsApp
                      </a>
                    </div>
                  )}
                </div>
                {myPhone && <p className="text-caption text-ink-tertiary">Your number {myPhone} was shared with {first}.</p>}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 text-body-sm text-ink-secondary">
                <p>If you accept, you and {first} will see each other’s mobile and WhatsApp numbers, in this chat only.</p>
                <p className="flex items-center gap-1.5 text-caption text-ink-tertiary">
                  <ShieldTick size={14} color="currentColor" className="shrink-0" /> {SHARE_PRIVACY_NOTE}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
