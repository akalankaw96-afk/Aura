"use client";

import { favouriteProfile, useFavourites } from "@/lib/connections";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight2, Book1, Briefcase, Cake, Crown1, Heart, Ruler, ShieldTick, Star1, Verify } from "iconsax-react";
import { cn } from "@/lib/cn";
import { requirePaidAction } from "@/lib/usage";
import { requireMember } from "@/lib/session";
import { Flag } from "@/components/ui/Flag";
import type { FeaturedProfile } from "@/content/home";

/**
 * Figma: Profile Card (16:1057) as used in "04 Featured profiles".
 * 296 × 497 · padding 8 · radius lg · border default · Shadow/SM.
 * Hover: border focus + Shadow/LG. One action: "View details" (Button Primary S, full width).
 * The heart on the photo shortlists the profile.
 * `promoted` swaps the Horoscope badge for the gold "Promoted" badge (Search → Promoted profiles).
 */
export function ProfileCard({
  profile,
  onInterest,
  onView,
  onShortlist,
  promoted,
  className,
  style,
}: {
  profile: FeaturedProfile;
  promoted?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onInterest?: (p: FeaturedProfile) => boolean | void | Promise<boolean>;
  onView?: (p: FeaturedProfile) => void;
  onShortlist?: (p: FeaturedProfile, saved: boolean) => void;
}) {
  const { profiles, save } = useFavourites();
  const saved = profiles.some((entry) => entry.id === profile.id);
  const [sent, setSent] = useState(false);

  return (
    <article
      style={style}
      className={cn(
        "flex flex-col rounded-lg border border-line bg-surface-card p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-focus hover:shadow-lg",
        promoted && "promo-shine border-premium-line",
        className
      )}
    >
      {/* Photo 280 × 264 */}
      <div
        className={cn("relative aspect-[280/264] overflow-hidden rounded-sm bg-surface-muted", onView && "cursor-pointer group")}
        onClick={() => onView?.(profile)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photo}
          alt={`Profile photo of ${profile.name || profile.id}`}
          loading="lazy"
          onError={(e) => {
            // photo missing → the bride / groom illustration (Figma: photo hidden)
            const img = e.currentTarget;
            const fallback = profile.gender === "groom" ? "/brand/groom.png" : "/brand/bride.png";
            if (!img.src.endsWith(fallback)) img.src = fallback;
          }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none">
          <div className="flex items-start justify-between">
            <div className="flex flex-col items-start gap-1.5">
              {profile.verified !== false && (
                <span className="inline-flex h-[22px] items-center gap-1 on-photo rounded-full bg-success-bg px-2 text-label-sm text-success-fg">
                  <Verify size={14} color="currentColor" /> Verified
                </span>
              )}
              {promoted ? (
                <span className="promo-badge on-photo inline-flex h-[22px] items-center gap-1 rounded-full bg-premium-bg px-2 text-label-sm text-premium-fg">
                  <Crown1 size={14} color="currentColor" /> Promoted
                </span>
              ) : profile.horoscope && (
                <span className="inline-flex h-[22px] items-center gap-1 on-photo rounded-full bg-info-bg px-2 text-label-sm text-info-fg">
                  <Star1 size={14} color="currentColor" /> Horoscope
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label={saved ? `Remove ${profile.name || profile.id} from shortlist` : `Shortlist ${profile.name || profile.id}`}
              aria-pressed={saved}
              onClick={(e) => {
                e.stopPropagation();
                if (!requireMember("shortlist profiles")) return;
                const nextSaved = save(favouriteProfile(profile));
                onShortlist?.(profile, nextSaved);
              }}
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-glass-strong text-brand transition-transform hover:scale-105 active:scale-95"
            >
              <Heart size={20} color="currentColor" variant={saved ? "Bold" : "Linear"} />
            </button>
          </div>
          <span className="inline-flex h-[22px] w-fit items-center gap-1 rounded-full bg-surface-scrim px-2 text-label-sm text-ink-on-brand backdrop-blur-[8px]">
            <ShieldTick size={14} color="currentColor" /> Photo verified
          </span>
        </div>
      </div>

      {/* Body: padding 16/12/12/12, gap 16 */}
      <div className="flex flex-1 flex-col gap-4 px-3 pb-3 pt-4">
        <div
          className={cn("flex flex-col gap-1", onView && "cursor-pointer")}
          onClick={() => onView?.(profile)}
        >
          {/* public name (ID when the member has none yet) */}
          <h3 className="truncate text-h5 text-ink transition-colors hover:text-brand-text">{profile.name || profile.id}</h3>
          <p className="flex items-center gap-1.5 text-body-sm text-ink-secondary">
            <Flag country={profile.country} />
            {profile.location}
          </p>
        </div>

        {/* 2 columns; drops to 1 when the card is narrow so values aren’t cut to “28…” */}
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(104px,1fr))] gap-x-2 gap-y-2">
          <Detail icon={<Cake size={18} color="currentColor" />} label="Age" value={`${profile.age} years`} />
          <Detail icon={<Ruler size={18} color="currentColor" />} label="Height" value={profile.height} />
          <Detail icon={<Briefcase size={18} color="currentColor" />} label="Profession" value={profile.profession} />
          <Detail icon={<Book1 size={18} color="currentColor" />} label="Religion" value={profile.religion} />
        </dl>

        <div className="h-px bg-line" />

        {onInterest ? (
          // wraps: when the card is narrow "View" moves to its own full-width row instead of spilling out
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (!requirePaidAction("interests", "send an interest")) return;
                const result = onInterest(profile);
                if (result instanceof Promise) void result.then((ok) => ok && setSent(true));
                else if (result !== false) setSent(true);
              }}
              disabled={sent}
              className="flex h-[42px] min-w-0 flex-[1_1_auto] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-subtle px-4 text-button-sm text-brand-text transition-shadow hover:ring-1 hover:ring-inset hover:ring-brand disabled:cursor-default disabled:ring-0"
            >
              <Heart size={18} color="currentColor" variant={sent ? "Bold" : "Linear"} />
              {sent ? "Interest sent" : "Send interest"}
            </button>
            {onView ? (
              <button
                type="button"
                onClick={() => onView(profile)}
                className="flex h-[42px] flex-[1_1_auto] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-gradient px-4 text-button-sm text-ink-on-brand transition-shadow hover:shadow-glow"
              >
                View <ArrowRight2 size={18} color="currentColor" />
              </button>
            ) : (
              <Link
                href={`/search?id=${profile.id}`}
                className="flex h-[42px] flex-[1_1_auto] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-gradient px-4 text-button-sm text-ink-on-brand transition-shadow hover:shadow-glow"
              >
                View <ArrowRight2 size={18} color="currentColor" />
              </Link>
            )}
          </div>
        ) : onView ? (
          <button
            type="button"
            onClick={() => onView(profile)}
            className="group/btn flex h-[42px] w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-4 text-button-sm text-ink-on-brand transition-shadow hover:shadow-glow"
          >
            View details <ArrowRight2 size={18} color="currentColor" className="transition-transform group-hover/btn:translate-x-0.5" />
          </button>
        ) : (
          <Link
            href={`/search?id=${profile.id}`}
            className="group/btn flex h-[42px] w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-4 text-button-sm text-ink-on-brand transition-shadow hover:shadow-glow"
          >
            View details <ArrowRight2 size={18} color="currentColor" className="transition-transform group-hover/btn:translate-x-0.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="relative flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-icon-brand">{icon}</span>
      <dt className="sr-only">{label}</dt>
      <dd className={cn("truncate text-body-sm font-semibold text-ink")}>{value}</dd>
    </div>
  );
}
