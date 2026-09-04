"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORIES = [
  {
    id: "notebook",
    href: "/customize/notebook",
    en: "Notebook",
    ar: "دفتر",
    image: "/images/customize/notebook-card.jpg",
    textTone: "dark",
  },
  {
    id: "poster",
    href: "/customize/poster",
    en: "Poster",
    ar: "بوستر",
    image: "/images/customize/poster-card.jpg",
    textTone: "dark",
  },
  {
    id: "frame",
    href: "/customize/frame",
    en: "Frame",
    ar: "إطار",
    image: "/images/customize/frame-card.jpg",
    textTone: "dark",
  },
  {
    id: "bookmark",
    href: "/customize/bookmark",
    en: "Bookmark",
    ar: "فاصل كتاب",
    image: "/images/customize/bookmark-card.jpg",
    textTone: "dark",
    wide: true,
  },
];

export default function CustomizeHub() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="chub-page">
      <section className="chub-hero">
        <div className="chub-hero-text">
          <h1
            className={`chub-reference-title ${isAr ? "chub-reference-title-ar" : "font-heading"}`}
            dir={isAr ? "rtl" : "ltr"}
          >
            {isAr ? (
              <span className="chub-arabic-title">
                <span className="chub-arabic-title-line">جاهز لصنع شيء</span>
                <span className="chub-arabic-title-line chub-arabic-title-line-last">
                  <span className="chub-title-brush">مميز</span>
                  <span>اليوم؟</span>
                </span>
              </span>
            ) : (
              <>
                <span>Ready to Make</span>
                <br />
                <span>
                  Something <em>Unique</em>
                </span>
                <br />
                <span>Today?</span>
              </>
            )}
          </h1>
          <p className={`chub-sub ${isAr ? "chub-sub-ar" : ""}`}>
            {isAr
              ? "اختر منتجاً بالأسفل لتبدأ تخصيصه بنفسك."
              : "select product below to start customizing your own"}
          </p>
        </div>
      </section>

      <section className="chub-grid">
        {CATEGORIES.map((cat) => (
          <Link
            href={cat.href}
            key={cat.id}
            className={`chub-card chub-card-${cat.id} ${cat.wide ? "chub-wide" : ""} chub-text-${cat.textTone}`}
          >
            <Image
              src={cat.image}
              alt={isAr ? cat.ar : cat.en}
              fill
              sizes={cat.wide ? "100vw" : "(max-width: 900px) 50vw, 33vw"}
              className="chub-card-img"
            />
            <span
              className={`chub-card-title ${isAr ? "font-arabic-heading" : "font-heading"}`}
            >
              {isAr ? cat.ar : cat.en}
            </span>
            <span className="chub-card-arrow">→</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
