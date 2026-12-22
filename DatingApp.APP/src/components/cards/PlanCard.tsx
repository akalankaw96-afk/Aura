import React from "react";
import { Crown1, TickCircle } from "iconsax-react";
import { cn } from "@/lib/cn";

/**
 * Figma: Pricing Card (padding 32, gap 24, radius xl). One card for the Home pricing section and the Plans page,
 * so both look and move the same (QA Issue 3, 2026-12-22).
 * Hover / keyboard focus: lift 8px + deeper shadow. Gold (featured): soft gold glow in the top-right corner that
 * brightens, a light sweep across the card (900ms) and a pink glow shadow. Others: brand bar grows along the top.
 * Ticks pop one after another. Nothing moves with "reduce motion".
 */
export interface PlanCardProps {
  name: string;
  /** Gold: wine card with glow + sweep */
  featured?: boolean;
  /** "Most popular" pill on the featured card */
  popularLabel?: string;
  /** extra pill beside the name (e.g. "Your plan") */
  badge?: React.ReactNode;
  description: string;
  features: string[];
  price: string;
  period: string;
  /** the button / link at the bottom */
  action: React.ReactNode;
  /** heading level inside the page (Home: h3 under the section title, Plans: h2) */
  headingLevel?: "h2" | "h3";
  className?: string;
  style?: React.CSSProperties;
}

export function PlanCard({
  name,
  featured,
  popularLabel = "Most popular",
  badge,
  description,
  features,
  price,
  period,
  action,
  headingLevel = "h2",
  className,
  style,
}: PlanCardProps) {
  const Heading = headingLevel;
  return (
    <article
      style={style}
      className={cn(
        "group relative isolate flex min-w-0 flex-col gap-6 overflow-hidden rounded-xl p-6 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 focus-within:-translate-y-2 motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0 sm:p-8",
        featured
          ? "bg-brand-strong text-ink-on-brand shadow-xl hover:shadow-[0_24px_60px_-12px_rgba(190,24,93,0.55)] focus-within:shadow-[0_24px_60px_-12px_rgba(190,24,93,0.55)]"
          : "border border-line bg-surface-card shadow-sm hover:border-brand-focus hover:shadow-xl focus-within:border-brand-focus focus-within:shadow-xl",
        className,
      )}
    >
      {featured ? (
        <>
          {/* soft glow + light sweep across the Gold card */}
          <span aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(253,224,171,0.35),transparent_65%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 -translate-x-[150%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent)] transition-transform duration-[900ms] ease-out group-hover:translate-x-[420%] motion-reduce:hidden"
          />
        </>
      ) : (
        /* brand bar grows along the top edge */
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-gradient transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-within:scale-x-100" />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading className="text-h5">{name}</Heading>
        {featured && (
          <span className="inline-flex h-[22px] items-center gap-1 rounded-full bg-premium-bg px-2 text-label-sm text-premium-fg">
            <Crown1 size={14} color="currentColor" /> {popularLabel}
          </span>
        )}
        {badge}
      </div>
      <p className={cn("text-body-md", featured ? "text-ink-on-brand" : "text-ink-secondary")}>{description}</p>
      <ul className="flex flex-col gap-3">
        {features.map((f, i) => (
          <li key={f} className={cn("flex items-center gap-2 text-body-md", featured ? "text-ink-on-brand" : "text-ink")}>
            <TickCircle
              size={20}
              color="currentColor"
              // ticks pop one after another on hover
              style={{ transitionDelay: `${i * 45}ms` }}
              className={cn(
                "shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-125 motion-reduce:group-hover:scale-100",
                featured ? "text-ink-on-brand" : "text-success-fg",
              )}
            />{" "}
            {f}
          </li>
        ))}
      </ul>
      <div className={cn("h-px", featured ? "bg-brand" : "bg-line")} />
      <p className="flex flex-wrap items-baseline gap-x-1">
        <span className="whitespace-nowrap text-h1">{price}</span>
        <span className={cn("text-body-md", featured ? "text-ink-on-brand" : "text-ink-secondary")}>{period}</span>
      </p>
      {action}
    </article>
  );
}
