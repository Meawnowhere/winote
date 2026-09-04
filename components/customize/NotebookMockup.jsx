"use client";

// Realistic-ish spiral notebook mockup, entirely CSS/HTML — no photos needed.
// Renders: a coil spiral edge, a full-bleed cover (color or uploaded image),
// and a nameplate badge for label/title/subtitle, matching the look of a
// real personalized spiral notebook photo.

const PAGE_PATTERN = {
  dotted: {
    image: "radial-gradient(rgba(20,21,26,0.4) 1px, transparent 1.4px)",
    size: "7px 7px",
  },
  lined: {
    image:
      "repeating-linear-gradient(0deg, rgba(20,21,26,0.28) 0 1px, transparent 1px 8px)",
    size: "100% 8px",
  },
  grid: {
    image:
      "repeating-linear-gradient(0deg, rgba(20,21,26,0.22) 0 1px, transparent 1px 8px), repeating-linear-gradient(90deg, rgba(20,21,26,0.22) 0 1px, transparent 1px 8px)",
    size: "8px 8px",
  },
  plain: { image: "none", size: "auto" },
  weekly: {
    image:
      "repeating-linear-gradient(0deg, rgba(20,21,26,0.32) 0 1px, transparent 1px 13px)",
    size: "100% 13px",
  },
};

export default function NotebookMockup({
  sizeId = "a5",
  colorHex = "#33415c",
  pages = "dotted",
  title = "",
  subtitle = "",
  label = "",
  coverImage = null,
  titlePlaceholder = "Your title here",
}) {
  const pattern = PAGE_PATTERN[pages] || PAGE_PATTERN.dotted;
  const hasText = Boolean(title || subtitle || label);

  return (
    <div className="nbc-stage">
      <div
        className={`nbc-pages-peek nbc-pages-peek-${sizeId}`}
        style={{ backgroundImage: pattern.image, backgroundSize: pattern.size }}
      />
      <div className={`nbc-notebook nbc-notebook-${sizeId}`}>
        <span className="nbc-spiral" aria-hidden="true" />
        <div className="nbc-cover" style={{ background: colorHex }}>
          {coverImage && (
            <div className="nbc-cover-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="" />
            </div>
          )}
          {hasText && (
            <div className="nbc-plate">
              {label ? <span className="nbc-plate-label">{label}</span> : null}
              <span className="nbc-plate-title">
                {title || titlePlaceholder}
              </span>
              {subtitle ? (
                <span className="nbc-plate-subtitle">{subtitle}</span>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
