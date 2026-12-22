"use client";

import React from "react";
import { PlanCard } from "@/components/cards/PlanCard";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/context/LanguageContext";
import { PRICING } from "@/content/home";

/**
 * Figma: 06 Pricing — padding 96/80, gap 48. Three Pricing Cards (shared `PlanCard`, the same card and hover
 * animation as the Plans page — QA Issue 3). Gold = bg-brand-strong.
 * Mobile: Gold first (Figma: Home — Mobile 390).
 */
export function Pricing() {
  const { t, lang } = useLanguage();

  return (
    <section id="pricing" className="scroll-mt-28 py-16 lg:py-24">
      <div className="container-page flex flex-col gap-12">
        <SectionHeader eyebrow={t.pricing.eyebrow} title={t.pricing.title} description={t.pricing.subtitle} />
        <div className="reveal-stagger mx-auto grid w-full max-w-[1216px] gap-6 md:grid-cols-3 md:gap-8">
          {PRICING.plans.map((p) => {
            const gold = !!p.popular;
            const name = p.id === "free" ? t.pricing.free : p.id === "gold" ? t.pricing.gold : t.pricing.platinum;
            const desc =
              lang === "si"
                ? p.id === "free"
                  ? "පැතිකඩ සාදා යෝජනා සෙවීම අරඹන්න"
                  : p.id === "gold"
                  ? "විවාහයක් අපේක්ෂා කරන පවුල් සඳහා"
                  : "අපගේ විශේෂඥ සහයෝගය සමඟින්"
                : p.description;

            const features =
              lang === "si"
                ? p.id === "free"
                  ? ["පැතිකඩක් සාදා පළ කරන්න", "සියලුම යෝජනා පිරික්සන්න", "මසකට කැමැත්ත 5ක් නොමිලේ", "ආරක්ෂාව සහ පෞද්ගලිකත්ව පාලනය"]
                  : p.id === "gold"
                  ? ["සීමාරහිත කැමැත්ත ප්‍රකාශ කිරීම්", "එකඟ වූ පසු දුරකථන අංක ලබාගැනීම", "කේන්දර සටහන් පරීක්ෂාව", "සෙවුම් ප්‍රතිඵලවල ප්‍රමුඛතාවය"]
                  : ["රන් සැලසුමේ සියල්ල", "පුද්ගලික මැච්මේකර් සහය", "සතිපතා තෝරාගත් ගැළපීම්", "ප්‍රමුඛතා සත්‍යාපනය"]
                : p.features;

            const period =
              lang === "si"
                ? p.id === "free"
                  ? "/ සදහටම"
                  : "/ මසකට"
                : p.period;

            const ctaText =
              lang === "si"
                ? p.id === "free"
                  ? "නොමිලේ අරඹන්න"
                  : p.id === "gold"
                  ? "රන් සැලසුම තෝරන්න"
                  : "ප්ලැටිනම් තෝරන්න"
                : p.cta;

            return (
              <PlanCard
                key={p.id}
                headingLevel="h3"
                // phones: Gold first (Figma: Home — Mobile 390)
                className={gold ? "order-first md:order-none" : undefined}
                name={name}
                featured={gold}
                popularLabel={lang === "si" ? "වඩාත් ජනප්‍රියයි" : "Most popular"}
                description={desc}
                features={features}
                price={p.price}
                period={period}
                action={
                  <ButtonLink href={p.href} fullWidth size="md" variant={gold ? "white" : "primary"}>
                    {ctaText}
                  </ButtonLink>
                }
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
