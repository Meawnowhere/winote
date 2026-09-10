"use client";

import BookmarkTassel from "./BookmarkTassel";

const FALLBACK_IMAGES = {
  poster: "/images/customize/poster-card.jpg",
  frame: "/images/customize/frame-card.jpg",
  bookmark: "/images/customize/bookmark-card.jpg",
};

function PreviewImage({ src, alt = "" }) {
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

function BookmarkMockup({ image, threadMode, threadColor, imageLabel }) {
  return (
    <div className="custom-mockup custom-mockup-bookmark">
      <div className="custom-bookmark-shadow" />
      <div className="custom-bookmark-object">
        <div className="custom-bookmark-image">
          <PreviewImage
            src={image || FALLBACK_IMAGES.bookmark}
            alt={imageLabel}
          />
        </div>
        <span className="custom-bookmark-hole" aria-hidden="true" />
        {threadMode === "with" && (
          <span className="custom-bookmark-tassel">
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
    />
  );
}
