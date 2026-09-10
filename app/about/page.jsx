"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="about-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="hero-split about-hero">
        <div className="about-hero-copy">
          <p className="catalog-eyebrow">
            {isAr ? "عن وينوت" : "The Winote story"}
          </p>
          <h1 className="font-heading">
            {isAr
              ? "قرطاسية تصنع مساحة لأفكارك."
              : "Stationery that makes room for your ideas."}
          </h1>
          <p>
            {isAr
              ? "وينوت علامة قرطاسية جزائرية نؤمن بأن الصفحة الجيدة يمكن أن تغيّر طريقة شعورك بيومك."
              : "Winote is an Algerian stationery studio built around a simple belief: a good page can change the way a day feels."}
          </p>
        </div>
        <div className="hero-split-media about-hero-image">
          <Image
            src="/images/p1.jpg"
            alt={isAr ? "منتجات وينوت" : "Winote stationery"}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      </section>

      <section className="about-values section-pad">
        <div>
          <p className="catalog-eyebrow">
            {isAr ? "ما نؤمن به" : "What matters to us"}
          </p>
          <h2 className="font-heading">
            {isAr
              ? "أشياء صغيرة، أثر كبير."
              : "Small objects, lasting rituals."}
          </h2>
        </div>
        <div className="about-value-list">
          <p>
            <b>01</b>
            <span>
              {isAr
                ? "تصميم هادئ ومفيد للاستخدام اليومي."
                : "Quiet, useful design for everyday use."}
            </span>
          </p>
          <p>
            <b>02</b>
            <span>
              {isAr
                ? "منتجات تساعدك على التوقف والتخطيط والتعبير."
                : "Products that help you pause, plan, and express yourself."}
            </span>
          </p>
          <p>
            <b>03</b>
            <span>
              {isAr
                ? "قرطاسية محلية تصل إلى كل ولايات الجزائر."
                : "Local stationery, delivered across all 69 wilayas of Algeria."}
            </span>
          </p>
        </div>
      </section>

      <section className="about-cta">
        <h2 className="font-heading">
          {isAr ? "ابدأ بصفحة جديدة." : "Start with a fresh page."}
        </h2>
        <Link href="/collections">
          {isAr ? "تصفح المجموعات" : "Explore collections"}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
