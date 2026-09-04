"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

/*
 * Feedback gallery classes:
 * feedback-gallery, feedback-gallery__header, feedback-gallery__hero,
 * feedback-gallery__rail, feedback-gallery__grid, feedback-gallery__card,
 * feedback-gallery__empty, feedback-gallery__lightbox, feedback-gallery__control.
 * All styles are colocated so this component can be dropped into a page without
 * adding a global stylesheet dependency.
 */

function ArrowIcon({ direction = "next" }) {
  return (
    <svg
      aria-hidden="true"
      className={`feedback-gallery__arrow feedback-gallery__arrow--${direction}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
    >
      <path d={direction === "next" ? "M8 4l8 8-8 8" : "M16 4l-8 8 8 8"} />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="feedback-gallery__close-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

function formatDate(value, lang) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getCaption(photo, lang) {
  if (!photo) return "";
  const preferred = lang === "ar" ? photo.caption_ar : photo.caption_en;
  const alternate = lang === "ar" ? photo.caption_en : photo.caption_ar;
  return preferred || alternate || "";
}

function GallerySkeleton() {
  return (
    <div
      className="feedback-gallery__skeleton-grid"
      aria-label="Loading photos"
    >
      <div className="feedback-gallery__skeleton feedback-gallery__skeleton--large" />
      <div className="feedback-gallery__skeleton" />
      <div className="feedback-gallery__skeleton" />
      <div className="feedback-gallery__skeleton" />
    </div>
  );
}

export default function FeedbackGallery({
  photos,
  loading = false,
  className = "",
  onPhotoSelect,
}) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isLoading = loading || photos === undefined || photos === null;
  const safePhotos = useMemo(() => {
    if (!Array.isArray(photos)) return [];

    return photos.filter(
      (photo) =>
        photo &&
        typeof photo === "object" &&
        typeof photo.image_url === "string" &&
        photo.image_url.trim().length > 0,
    );
  }, [photos]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedIndex((current) =>
      safePhotos.length ? Math.min(current, safePhotos.length - 1) : 0,
    );
  }, [safePhotos.length]);

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsLightboxOpen(false);
      if (event.key === "ArrowLeft") {
        setSelectedIndex((current) =>
          safePhotos.length
            ? (current - 1 + safePhotos.length) % safePhotos.length
            : 0,
        );
      }
      if (event.key === "ArrowRight") {
        setSelectedIndex((current) =>
          safePhotos.length ? (current + 1) % safePhotos.length : 0,
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isLightboxOpen, safePhotos.length]);

  const selectedPhoto = safePhotos[selectedIndex];
  const selectedCaption = getCaption(selectedPhoto, lang);
  const selectedDate = formatDate(selectedPhoto?.created_at, lang);

  const selectPhoto = (index, openLightbox = false) => {
    const photo = safePhotos[index];
    if (!photo) return;
    setSelectedIndex(index);
    onPhotoSelect?.(photo);
    if (openLightbox) setIsLightboxOpen(true);
  };

  const movePhoto = (step) => {
    if (!safePhotos.length) return;
    const nextIndex =
      (selectedIndex + step + safePhotos.length) % safePhotos.length;
    selectPhoto(nextIndex);
  };

  return (
    <section
      className={`feedback-gallery ${className}`.trim()}
      dir={isAr ? "rtl" : "ltr"}
      aria-label={isAr ? "معرض آراء العملاء" : "Customer feedback gallery"}
    >
      <div className="feedback-gallery__header">
        <div className="feedback-gallery__rule" aria-hidden="true" />
        <p className="feedback-gallery__count">
          {isLoading
            ? isAr
              ? "جار التحميل"
              : "Gathering notes"
            : `${safePhotos.length} ${isAr ? "صور" : safePhotos.length === 1 ? "photograph" : "photographs"}`}
        </p>
      </div>

      {isLoading ? (
        <GallerySkeleton />
      ) : safePhotos.length ? (
        <>
          <div className="feedback-gallery__feature-wrap">
            <button
              type="button"
              className="feedback-gallery__hero"
              onClick={() => selectPhoto(selectedIndex, true)}
              aria-label={
                isAr ? "فتح الصورة المكبرة" : "Open selected photograph"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="feedback-gallery__hero-image"
                src={selectedPhoto.image_url}
                alt={
                  selectedCaption ||
                  (isAr ? "صورة من عميل" : "Photograph shared by a customer")
                }
              />
              <span
                className="feedback-gallery__hero-wash"
                aria-hidden="true"
              />
              <span className="feedback-gallery__hero-meta">
                <span>
                  {String(selectedIndex + 1).padStart(2, "0")}{" "}
                  <span aria-hidden="true">/</span>{" "}
                  {String(safePhotos.length).padStart(2, "0")}
                </span>
                <span className="feedback-gallery__open-label">
                  {isAr ? "عرض الصورة" : "View photograph"}
                  <ArrowIcon direction={isAr ? "prev" : "next"} />
                </span>
              </span>
            </button>

            <div className="feedback-gallery__feature-copy">
              <p className="feedback-gallery__eyebrow">
                {isAr ? "من دفاتر مجتمعنا" : "From the Winote desk"}
              </p>
              <p className="feedback-gallery__caption">
                {selectedCaption ||
                  (isAr
                    ? "لحظة صغيرة تستحق أن تُحفظ."
                    : "A small moment worth keeping.")}
              </p>
              {selectedDate ? (
                <time
                  className="feedback-gallery__date"
                  dateTime={selectedPhoto.created_at}
                >
                  {selectedDate}
                </time>
              ) : null}
            </div>
          </div>

          <div
            className="feedback-gallery__rail"
            role="listbox"
            aria-label={isAr ? "اختيار صورة" : "Select a photograph"}
          >
            {safePhotos.map((photo, index) => (
              <button
                type="button"
                role="option"
                aria-selected={selectedIndex === index}
                className={`feedback-gallery__thumb ${
                  selectedIndex === index
                    ? "feedback-gallery__thumb--active"
                    : ""
                }`}
                key={photo.id ?? `${photo.image_url}-${index}`}
                onClick={() => selectPhoto(index)}
                aria-label={`${isAr ? "الصورة" : "Photograph"} ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.image_url}
                  alt=""
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </button>
            ))}
          </div>

          <div className="feedback-gallery__grid">
            {safePhotos.map((photo, index) => (
              <button
                type="button"
                className={`feedback-gallery__card ${
                  selectedIndex === index
                    ? "feedback-gallery__card--selected"
                    : ""
                }`}
                key={`card-${photo.id ?? `${photo.image_url}-${index}`}`}
                onClick={() => selectPhoto(index, true)}
                aria-label={`${isAr ? "فتح الصورة" : "Open photograph"} ${index + 1}`}
              >
                <span className="feedback-gallery__card-image-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.image_url}
                    alt={getCaption(photo, lang) || ""}
                    className="feedback-gallery__card-image"
                    loading="lazy"
                  />
                  <span className="feedback-gallery__card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                {getCaption(photo, lang) ? (
                  <span className="feedback-gallery__card-caption">
                    {getCaption(photo, lang)}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="feedback-gallery__empty">
          <span className="feedback-gallery__empty-mark" aria-hidden="true">
            —
          </span>
          <p className="feedback-gallery__empty-title">
            {isAr ? "لا توجد صور بعد" : "No photographs yet"}
          </p>
          <p className="feedback-gallery__empty-copy">
            {isAr
              ? "ستظهر هنا اللحظات التي يشاركها مجتمع وينوت."
              : "The moments shared by our community will find their place here."}
          </p>
        </div>
      )}

      {isLightboxOpen && selectedPhoto ? (
        <div
          className="feedback-gallery__lightbox"
          role="presentation"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="feedback-gallery__lightbox-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? "عرض الصورة" : "Expanded photograph"}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="feedback-gallery__control feedback-gallery__control--close"
              onClick={() => setIsLightboxOpen(false)}
              aria-label={isAr ? "إغلاق" : "Close"}
            >
              <CloseIcon />
            </button>
            <div className="feedback-gallery__lightbox-image-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPhoto.image_url}
                alt={
                  selectedCaption ||
                  (isAr
                    ? "صورة موسعة من عميل"
                    : "Expanded photograph shared by a customer")
                }
                className="feedback-gallery__lightbox-image"
              />
            </div>
            <div className="feedback-gallery__lightbox-footer">
              <div>
                <p className="feedback-gallery__lightbox-index">
                  {String(selectedIndex + 1).padStart(2, "0")}{" "}
                  <span aria-hidden="true">/</span>{" "}
                  {String(safePhotos.length).padStart(2, "0")}
                </p>
                {selectedCaption ? (
                  <p className="feedback-gallery__lightbox-caption">
                    {selectedCaption}
                  </p>
                ) : null}
              </div>
              <div className="feedback-gallery__lightbox-actions">
                <button
                  type="button"
                  className="feedback-gallery__control"
                  onClick={() => movePhoto(-1)}
                  disabled={safePhotos.length < 2}
                  aria-label={isAr ? "الصورة السابقة" : "Previous photograph"}
                >
                  <ArrowIcon direction="prev" />
                </button>
                <button
                  type="button"
                  className="feedback-gallery__control"
                  onClick={() => movePhoto(1)}
                  disabled={safePhotos.length < 2}
                  aria-label={isAr ? "الصورة التالية" : "Next photograph"}
                >
                  <ArrowIcon direction="next" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .feedback-gallery {
          --feedback-ink: var(--fg, #23252d);
          --feedback-muted: var(--muted, #77746d);
          --feedback-paper: var(--bg-soft, #f6f2ea);
          --feedback-line: var(--border, #dfd8cb);
          --feedback-accent: var(--accent-warm, #b7694d);
          color: var(--feedback-ink);
          width: 100%;
        }

        .feedback-gallery__header {
          align-items: center;
          display: flex;
          gap: 1rem;
          margin-bottom: clamp(1.25rem, 3vw, 2rem);
        }

        .feedback-gallery__rule {
          background: var(--feedback-accent);
          height: 1px;
          width: 3.2rem;
        }

        .feedback-gallery__count,
        .feedback-gallery__eyebrow,
        .feedback-gallery__date,
        .feedback-gallery__card-number,
        .feedback-gallery__lightbox-index {
          font-family: var(--font-menu, "Segoe UI", sans-serif);
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .feedback-gallery__count {
          color: var(--feedback-muted);
          font-size: 0.65rem;
          line-height: 1;
        }

        .feedback-gallery__feature-wrap {
          display: grid;
          gap: clamp(1.35rem, 4vw, 3.75rem);
          grid-template-columns: minmax(0, 1.55fr) minmax(14rem, 0.75fr);
          margin-bottom: clamp(1.35rem, 3vw, 2rem);
        }

        .feedback-gallery__hero {
          appearance: none;
          background: var(--feedback-paper);
          border: 0;
          cursor: zoom-in;
          min-height: clamp(19rem, 48vw, 36rem);
          overflow: hidden;
          padding: 0;
          position: relative;
          text-align: inherit;
          width: 100%;
        }

        .feedback-gallery__hero-image,
        .feedback-gallery__card-image,
        .feedback-gallery__lightbox-image {
          display: block;
          height: 100%;
          object-fit: cover;
          width: 100%;
        }

        .feedback-gallery__hero-image {
          transition: transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .feedback-gallery__hero:hover .feedback-gallery__hero-image,
        .feedback-gallery__hero:focus-visible .feedback-gallery__hero-image {
          transform: scale(1.025);
        }

        .feedback-gallery__hero-wash {
          background: linear-gradient(
            180deg,
            rgba(24, 26, 30, 0) 48%,
            rgba(24, 26, 30, 0.68)
          );
          inset: 0;
          pointer-events: none;
          position: absolute;
        }

        .feedback-gallery__hero-meta {
          align-items: end;
          bottom: 1.1rem;
          color: #f8f4ec;
          display: flex;
          font-family: var(--font-menu, "Segoe UI", sans-serif);
          font-size: 0.66rem;
          justify-content: space-between;
          left: 1.1rem;
          letter-spacing: 0.11em;
          position: absolute;
          right: 1.1rem;
          text-transform: uppercase;
        }

        .feedback-gallery__open-label {
          align-items: center;
          display: inline-flex;
          gap: 0.45rem;
        }

        .feedback-gallery__arrow {
          height: 1rem;
          width: 1rem;
        }

        .feedback-gallery__feature-copy {
          align-self: end;
          border-top: 1px solid var(--feedback-line);
          padding-top: 1rem;
        }

        .feedback-gallery__eyebrow {
          color: var(--feedback-accent);
          font-size: 0.62rem;
          margin-bottom: clamp(1rem, 3vw, 2rem);
        }

        .feedback-gallery__caption {
          font-family: var(--font-body, Georgia, serif);
          font-size: clamp(1.45rem, 3vw, 2.3rem);
          line-height: 1.12;
          max-width: 14ch;
        }

        .feedback-gallery__date {
          color: var(--feedback-muted);
          display: block;
          font-size: 0.58rem;
          margin-top: 1.35rem;
        }

        .feedback-gallery__rail {
          display: flex;
          gap: 0.65rem;
          margin-bottom: clamp(2.25rem, 5vw, 4rem);
          overflow-x: auto;
          padding: 0.2rem 0 0.4rem;
          scrollbar-width: thin;
        }

        .feedback-gallery__thumb {
          background: var(--feedback-paper);
          border: 1px solid transparent;
          cursor: pointer;
          flex: 0 0 clamp(3.6rem, 10vw, 5.2rem);
          height: clamp(4.5rem, 12vw, 6.5rem);
          opacity: 0.58;
          overflow: hidden;
          padding: 0.22rem;
          transition:
            border-color 220ms ease,
            opacity 220ms ease,
            transform 220ms ease;
        }

        .feedback-gallery__thumb:hover,
        .feedback-gallery__thumb:focus-visible,
        .feedback-gallery__thumb--active {
          border-color: var(--feedback-ink);
          opacity: 1;
          transform: translateY(-0.2rem);
        }

        .feedback-gallery__thumb img {
          height: 100%;
          object-fit: cover;
          width: 100%;
        }

        .feedback-gallery__grid {
          display: grid;
          gap: clamp(1rem, 2vw, 1.8rem);
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .feedback-gallery__card {
          appearance: none;
          background: transparent;
          border: 0;
          color: inherit;
          cursor: zoom-in;
          min-width: 0;
          padding: 0;
          text-align: start;
        }

        .feedback-gallery__card-image-wrap {
          aspect-ratio: 0.86;
          background: var(--feedback-paper);
          display: block;
          overflow: hidden;
          position: relative;
        }

        .feedback-gallery__card-image {
          transition:
            transform 500ms cubic-bezier(0.2, 0.7, 0.2, 1),
            opacity 300ms ease;
        }

        .feedback-gallery__card:hover .feedback-gallery__card-image,
        .feedback-gallery__card:focus-visible .feedback-gallery__card-image,
        .feedback-gallery__card--selected .feedback-gallery__card-image {
          transform: scale(1.035);
        }

        .feedback-gallery__card-number {
          background: rgba(246, 242, 234, 0.9);
          bottom: 0.45rem;
          color: var(--feedback-ink);
          font-size: 0.55rem;
          left: 0.45rem;
          padding: 0.28rem 0.35rem;
          position: absolute;
        }

        .feedback-gallery__card-caption {
          color: var(--feedback-muted);
          display: block;
          font-family: var(--font-body, Georgia, serif);
          font-size: 0.98rem;
          line-height: 1.25;
          padding-top: 0.65rem;
        }

        .feedback-gallery__empty {
          align-items: center;
          background: var(--feedback-paper);
          border: 1px solid var(--feedback-line);
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: 18rem;
          padding: 2.5rem 1.5rem;
          text-align: center;
        }

        .feedback-gallery__empty-mark {
          color: var(--feedback-accent);
          font-family: var(--font-body, Georgia, serif);
          font-size: 2.2rem;
          line-height: 1;
          margin-bottom: 1rem;
        }

        .feedback-gallery__empty-title {
          font-family: var(--font-heading, Georgia, serif);
          font-size: 1.55rem;
          margin-bottom: 0.5rem;
        }

        .feedback-gallery__empty-copy {
          color: var(--feedback-muted);
          font-family: var(--font-body, Georgia, serif);
          font-size: 1.05rem;
          max-width: 25rem;
        }

        .feedback-gallery__skeleton-grid {
          display: grid;
          gap: clamp(1rem, 2vw, 1.8rem);
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .feedback-gallery__skeleton {
          animation: feedback-gallery-pulse 1.6s ease-in-out infinite;
          aspect-ratio: 0.86;
          background: linear-gradient(
            110deg,
            var(--feedback-paper) 30%,
            #eee8dd 45%,
            var(--feedback-paper) 60%
          );
          background-size: 220% 100%;
        }

        .feedback-gallery__skeleton--large {
          grid-column: span 2;
          grid-row: span 2;
        }

        .feedback-gallery__lightbox {
          align-items: center;
          background: rgba(28, 29, 32, 0.88);
          display: flex;
          inset: 0;
          justify-content: center;
          padding: clamp(0.8rem, 4vw, 3rem);
          position: fixed;
          z-index: 2000;
        }

        .feedback-gallery__lightbox-dialog {
          background: #f4efe6;
          max-height: 94dvh;
          max-width: 74rem;
          position: relative;
          width: min(100%, 74rem);
        }

        .feedback-gallery__lightbox-image-wrap {
          background: #e3ddd2;
          height: min(72dvh, 48rem);
        }

        .feedback-gallery__lightbox-image {
          object-fit: contain;
        }

        .feedback-gallery__lightbox-footer {
          align-items: center;
          display: flex;
          gap: 1rem;
          justify-content: space-between;
          padding: 0.9rem 1rem 1rem;
        }

        .feedback-gallery__lightbox-index {
          color: var(--feedback-accent);
          font-size: 0.58rem;
          margin-bottom: 0.25rem;
        }

        .feedback-gallery__lightbox-caption {
          font-family: var(--font-body, Georgia, serif);
          font-size: 1.1rem;
          line-height: 1.15;
          max-width: 38rem;
        }

        .feedback-gallery__lightbox-actions {
          display: flex;
          gap: 0.4rem;
        }

        .feedback-gallery__control {
          align-items: center;
          background: transparent;
          border: 1px solid rgba(35, 37, 45, 0.45);
          color: var(--feedback-ink);
          cursor: pointer;
          display: inline-flex;
          height: 2.55rem;
          justify-content: center;
          padding: 0;
          transition:
            background 180ms ease,
            color 180ms ease,
            opacity 180ms ease;
          width: 2.55rem;
        }

        .feedback-gallery__control:hover:not(:disabled),
        .feedback-gallery__control:focus-visible:not(:disabled) {
          background: var(--feedback-ink);
          color: #f4efe6;
        }

        .feedback-gallery__control:disabled {
          cursor: not-allowed;
          opacity: 0.3;
        }

        .feedback-gallery__close-icon {
          height: 1.15rem;
          width: 1.15rem;
        }

        .feedback-gallery__control--close {
          background: #f4efe6;
          border: 0;
          position: absolute;
          right: 0.7rem;
          top: 0.7rem;
          z-index: 1;
        }

        @keyframes feedback-gallery-pulse {
          0%,
          100% {
            background-position: 100% 0;
          }
          50% {
            background-position: 0 0;
          }
        }

        @media (max-width: 760px) {
          .feedback-gallery__feature-wrap {
            grid-template-columns: 1fr;
          }

          .feedback-gallery__feature-copy {
            padding: 1rem 0 0.4rem;
          }

          .feedback-gallery__caption {
            max-width: 22ch;
          }

          .feedback-gallery__grid,
          .feedback-gallery__skeleton-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .feedback-gallery__skeleton--large {
            grid-column: span 2;
            grid-row: span 1;
          }

          .feedback-gallery__lightbox-footer {
            align-items: flex-end;
          }
        }

        @media (max-width: 440px) {
          .feedback-gallery__hero {
            min-height: 22rem;
          }

          .feedback-gallery__hero-meta {
            align-items: flex-start;
            flex-direction: column;
            gap: 0.7rem;
          }

          .feedback-gallery__lightbox {
            padding: 0;
          }

          .feedback-gallery__lightbox-dialog {
            max-height: 100dvh;
          }

          .feedback-gallery__lightbox-image-wrap {
            height: 72dvh;
          }

          .feedback-gallery__lightbox-footer {
            padding: 0.8rem;
          }

          .feedback-gallery__lightbox-caption {
            font-size: 0.98rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .feedback-gallery *,
          .feedback-gallery *::before,
          .feedback-gallery *::after {
            animation-duration: 0.01ms !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
