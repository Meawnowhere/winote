"use client";

import BookmarkTassel from "./BookmarkTassel";

/**
 * The bookmark's two fiddly pieces — where the tassel hangs and what an empty
 * blade looks like — are styled inline on purpose. Both were getting broken by
 * a stale globals.css (a missing `position: absolute` drops the tassel out of
 * the overlay and it lands at the bottom of the card). Inline styles beat the
 * stylesheet, so the preview is correct no matter what state the CSS is in.
 */

// The loop drawn at (196, 14) in BookmarkTassel's viewBox is the point that
// lands on the punched hole. Width is a share of the bookmark and the -85%
// shift is derived from it, so the two stay locked together at any card size.
const TASSEL_ANCHOR = {
  position: "absolute",
  top: "0.2rem",
  left: "50%",
  zIndex: 2,
  width: "115%",
  transform: "translateX(-85%)",
  filter: "drop-shadow(0.15rem 0.35rem 0.45rem rgba(52, 44, 32, 0.32))",
  pointerEvents: "none",
};

const EMPTY_SLOT = {
  position: "relative",
  display: "grid",
  placeItems: "center",
  width: "100%",
  height: "100%",
  border: "1px dashed rgba(122, 96, 70, 0.32)",
  background:
    "repeating-linear-gradient(45deg, rgba(179, 108, 78, 0.04) 0 0.5rem, transparent 0.5rem 1rem), #efe7da",
};

const EMPTY_SLOT_LABEL = {
  position: "static",
  inset: "auto",
  padding: "0 0.5rem",
  color: "#8a7862",
  fontStyle: "italic",
  fontSize: "0.82rem",
  textAlign: "center",
  textShadow: "none",
};

const FALLBACK_IMAGES = {
  poster: "/images/customize/poster-card.jpg",
  frame: "/images/customize/frame-card.jpg",
};

// With nothing uploaded yet the bookmark shows as a blank blade rather than a
// stock photo, so the customer is always looking at their own product.
function PreviewImage({ src, alt = "", emptyLabel }) {
  if (!src) {
    return (
      <span className="custom-preview-empty" style={EMPTY_SLOT}>
        <span className="custom-image-placeholder" style={EMPTY_SLOT_LABEL}>
          {emptyLabel}
        </span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  );
}

function PosterMockup({ image, imageLabel }) {
  return (
    <div className="custom-mockup custom-mockup-poster">
      <div className="custom-paper-backdrop" />
      <div className="custom-poster-sheet">
        <PreviewImage src={image || FALLBACK_IMAGES.poster} alt={imageLabel} />
      </div>
    </div>
  );
}

function FrameMockup({ image, frameColor, sizeId, imageLabel }) {
  const frameStyle =
    frameColor === "black" ? "custom-frame-black" : "custom-frame-white";
  return (
    <div className={`custom-mockup custom-mockup-frame ${frameStyle}`}>
      <div className={`custom-frame-object custom-frame-${sizeId}`}>
        <div className="custom-frame-mat">
          <PreviewImage src={image || FALLBACK_IMAGES.frame} alt={imageLabel} />
        </div>
      </div>
    </div>
  );
}

function BookmarkMockup({
  image,
  threadMode,
  threadColor,
  imageLabel,
  emptyLabel,
}) {
  return (
    <div className="custom-mockup custom-mockup-bookmark">
      <div className="custom-bookmark-shadow" />
      <div className="custom-bookmark-object" style={{ position: "relative" }}>
        <div className="custom-bookmark-image">
          <PreviewImage src={image} alt={imageLabel} emptyLabel={emptyLabel} />
        </div>
        <span className="custom-bookmark-hole" />
        {threadMode === "with" && (
          <span className="custom-bookmark-tassel" style={TASSEL_ANCHOR}>
            <BookmarkTassel color={threadColor} />
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProductMockup({
  productKey,
  image,
  imageLabel,
  frameColor,
  sizeId,
  threadMode,
  threadColor,
  emptyLabel,
}) {
  if (productKey === "poster") {
    return <PosterMockup image={image} imageLabel={imageLabel} />;
  }
  if (productKey === "frame") {
    return (
      <FrameMockup
        image={image}
        imageLabel={imageLabel}
        frameColor={frameColor}
        sizeId={sizeId}
      />
    );
  }
  return (
    <BookmarkMockup
      image={image}
      imageLabel={imageLabel}
      threadMode={threadMode}
      threadColor={threadColor}
      emptyLabel={emptyLabel}
    />
  );
}
