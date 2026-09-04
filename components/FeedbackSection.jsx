"use client";

import { useLanguage } from "@/context/LanguageContext";
import FeedbackGallery from "@/components/FeedbackGallery";

/*
 * Feedback section classes:
 * feedback-section, feedback-section__intro, feedback-section__eyebrow,
 * feedback-section__title, feedback-section__lead, feedback-section__gallery.
 * The section intentionally composes FeedbackGallery rather than owning data
 * fetching, keeping it useful on product, home, and campaign pages.
 */

export default function FeedbackSection({
  photos,
  loading = false,
  className = "",
  title,
  intro,
  onPhotoSelect,
}) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const sectionTitle = title || (isAr ? "من دفاتر مجتمعنا" : "From your desk");
  const sectionIntro =
    intro ||
    (isAr
      ? "لحظات حقيقية، مكتوبة ومصوّرة من الأشخاص الذين يجعلون وينوت جزءاً من يومهم."
      : "Real moments, written and photographed by the people who make Winote part of their everyday.");

  return (
    <section
      className={`feedback-section ${className}`.trim()}
      dir={isAr ? "rtl" : "ltr"}
      aria-labelledby="feedback-section-title"
    >
      <div className="feedback-section__intro">
        <p className="feedback-section__eyebrow">
          {isAr ? "رسائل من مجتمعنا" : "A living archive"}
        </p>
        <h2 id="feedback-section-title" className="feedback-section__title">
          {sectionTitle}
        </h2>
        <p className="feedback-section__lead">{sectionIntro}</p>
      </div>

      <div className="feedback-section__gallery">
        <FeedbackGallery
          photos={photos}
          loading={loading}
          onPhotoSelect={onPhotoSelect}
        />
      </div>

      <style jsx>{`
        .feedback-section {
          background: var(--bg, #fbf8f2);
          color: var(--fg, #23252d);
          padding: clamp(4.5rem, 10vw, 9rem) clamp(1.1rem, 5vw, 4.5rem);
          position: relative;
        }

        .feedback-section::before {
          border-top: 1px solid var(--border, #dfd8cb);
          content: "";
          inset: clamp(1.4rem, 4vw, 3.5rem) clamp(1.1rem, 5vw, 4.5rem) auto;
          pointer-events: none;
          position: absolute;
        }

        .feedback-section__intro {
          align-items: end;
          display: grid;
          gap: 1rem clamp(2rem, 7vw, 7rem);
          grid-template-columns:
            minmax(8rem, 0.55fr) minmax(14rem, 1.1fr)
            minmax(13rem, 0.8fr);
          margin: 0 auto clamp(2.5rem, 6vw, 5rem);
          max-width: 1300px;
          padding-top: clamp(1.2rem, 3vw, 2rem);
        }

        .feedback-section__eyebrow {
          color: var(--accent-warm, #b7694d);
          font-family: var(--font-menu, "Segoe UI", sans-serif);
          font-size: 0.63rem;
          letter-spacing: 0.15em;
          line-height: 1.45;
          text-transform: uppercase;
        }

        .feedback-section__title {
          color: var(--primary, #64729a);
          font-family: var(--font-heading, Georgia, serif);
          font-size: clamp(2.25rem, 6vw, 5.2rem);
          font-weight: 400;
          letter-spacing: -0.035em;
          line-height: 0.93;
          max-width: 8ch;
        }

        .feedback-section__lead {
          color: var(--muted, #77746d);
          font-family: var(--font-body, Georgia, serif);
          font-size: clamp(1.1rem, 1.8vw, 1.4rem);
          line-height: 1.28;
          max-width: 23rem;
        }

        .feedback-section__gallery {
          margin: 0 auto;
          max-width: 1300px;
        }

        @media (max-width: 820px) {
          .feedback-section__intro {
            align-items: start;
            grid-template-columns: 0.75fr 1.25fr;
          }

          .feedback-section__lead {
            grid-column: 2;
          }
        }

        @media (max-width: 560px) {
          .feedback-section__intro {
            display: block;
          }

          .feedback-section__eyebrow {
            margin-bottom: 1.4rem;
          }

          .feedback-section__title {
            margin-bottom: 1.25rem;
            max-width: 10ch;
          }

          .feedback-section__lead {
            max-width: 25rem;
          }
        }
      `}</style>
    </section>
  );
}
