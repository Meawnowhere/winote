"use client";

import { useLanguage } from "@/context/LanguageContext";
import DigitalGridCard from "@/components/DigitalGridCard";

export default function DigitalDownloadsGrid({ products }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="digital-collection-page" dir={isAr ? "rtl" : "ltr"}>
      <p className="digital-collection-eyebrow">
        {isAr ? "المجموعة الرقمية" : "Digital Collection"}
      </p>
      <h1 className="font-heading digital-collection-title">
        {isAr ? "تحميلات رقمية" : "Digital Downloads"}
      </h1>

      {products.length === 0 ? (
        <p className="admin-empty">
          {isAr
            ? "لا توجد تحميلات متاحة حاليًا."
            : "No downloads available yet — check back soon."}
        </p>
      ) : (
        <div className="digital-grid">
          {products.map((p) => (
            <DigitalGridCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      )}
    </main>
  );
}
