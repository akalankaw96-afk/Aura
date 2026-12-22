"use client";

import React, { useId, useState } from "react";
import { Add, Minus } from "iconsax-react";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/context/LanguageContext";
import { FAQ } from "@/content/home";
import { ButtonLink } from "@/components/ui/Button";
import { SupportContactCard, type SupportChannel } from "@/components/sections/support/SupportContactCard";

/**
 * Figma: 07 FAQ — two columns (Intro 400 + Accordion 816, gap 64).
 * FAQ Item: padding 24, gap 12, radius lg. Open item = brand-subtle fill +
 * border-focus, minus toggle on bg-brand; closed = plus on bg-muted.
 */
export function Faq({ supportChannels }: Readonly<{ supportChannels: readonly SupportChannel[] }>) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(0);
  const base = useId();

  return (
    <section id="faq" className="scroll-mt-28 py-16 lg:py-24">
      <div className="container-page grid gap-8 lg:grid-cols-[400px_1fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionHeader align="left" eyebrow={t.faq.eyebrow} title={t.faq.title} description={t.faq.description} className="max-lg:mx-auto max-lg:items-center max-lg:text-center" />
          <HelpCard channels={supportChannels} className="hidden lg:flex" />
        </div>

        <div className="reveal-stagger flex flex-col gap-4">
          {t.faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className={cn("rounded-lg border p-6 shadow-sm transition-colors", isOpen ? "border-brand-focus bg-brand-subtle" : "border-line bg-surface-card")}>
                <h3>
                  <button
                    type="button"
                    id={`${base}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${base}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full items-center gap-4 text-left text-h6 text-ink"
                  >
                    <span className="flex-1">{item.q}</span>
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", isOpen ? "bg-brand text-ink-on-brand" : "bg-surface-muted text-ink")}>
                      {isOpen ? <Minus size={18} color="currentColor" /> : <Add size={18} color="currentColor" />}
                    </span>
                  </button>
                </h3>
                {isOpen && (
                  <p id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="mt-3 animate-fade-up text-body-md text-ink-secondary">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <HelpCard channels={supportChannels} className="lg:hidden" />
      </div>
    </section>
  );
}

/**
 * "Still have questions?" — the same wine contact card as /support (email, WhatsApp, hotline with Copy, hours and
 * reply time from `content/support.ts`), plus Contact support → /support (QA Issue 4).
 */
function HelpCard({ channels, className }: Readonly<{ channels: readonly SupportChannel[]; className?: string }>) {
  const { t } = useLanguage();
  return (
    <SupportContactCard
      channels={channels}
      eyebrow={t.faq.helpEyebrow}
      title={t.faq.helpTitle}
      text={t.faq.helpText}
      className={className}
      footer={
        <ButtonLink href={FAQ.help.href} variant="white" size="md" fullWidth>
          {t.faq.helpCta}
        </ButtonLink>
      }
    />
  );
}
