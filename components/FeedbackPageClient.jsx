"use client";

import { useLanguage } from "@/context/LanguageContext";
import FeedbackGallery from "@/components/FeedbackGallery";

export default function FeedbackPageClient({ photos }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="feedback-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="feedback-page__intro">
        <h1 className="feedback-page__eyebrow">
          {isAr ? "آراء العملاء" : "client's feedbacks "}
        </h1>
        
        
      </section>
      <div className="feedback-page__gallery">
        <FeedbackGallery photos={photos} />
      </div>
    </main>
  );
}
