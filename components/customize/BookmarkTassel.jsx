"use client";

// A small hand-drawn-style tassel: a loop of cord (as if threaded through
// the bookmark's punched hole), a twisted cord, a collar, and a fanned
// fringe below it. Pure SVG so it recolors instantly from `color` and
// never needs a new image asset per thread color.
export default function BookmarkTassel({ color = "#bd684b" }) {
  return (
    <svg
      className="custom-bookmark-tassel-svg"
      viewBox="0 0 64 140"
      style={{ color }}
      aria-hidden="true"
    >
      <ellipse
        cx="32"
        cy="13"
        rx="11"
        ry="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
      />
      <path
        d="M26 24 C 20 35 22 47 27 58 C 29 63 30 65 31 68"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M38 24 C 44 35 42 47 37 58 C 35 63 34 65 33 68"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <rect x="21" y="65" width="22" height="14" rx="7" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <line x1="25" y1="78" x2="15" y2="126" />
        <line x1="27" y1="78" x2="20" y2="131" />
        <line x1="29" y1="79" x2="25" y2="124" />
        <line x1="31" y1="79" x2="29" y2="133" />
        <line x1="32" y1="79" x2="33" y2="127" />
        <line x1="33" y1="79" x2="37" y2="131" />
        <line x1="35" y1="79" x2="41" y2="124" />
        <line x1="37" y1="78" x2="45" y2="132" />
        <line x1="39" y1="78" x2="49" y2="127" />
      </g>
    </svg>
  );
}
