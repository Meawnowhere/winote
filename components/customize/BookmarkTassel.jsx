"use client";

// A tall tassel: a loop of cord threaded through the bookmark's punched
// hole, a long twisted cord, a collar, and a full fanned fringe at the
// bottom — sized closer to a real bookmark tassel. Pure SVG so it
// recolors instantly from `color` and never needs a new image asset per
// thread color.
export default function BookmarkTassel({ color = "#bd684b" }) {
  return (
    <svg
      className="custom-bookmark-tassel-svg"
      viewBox="0 0 64 220"
      style={{ color }}
      aria-hidden="true"
    >
      <ellipse
        cx="32"
        cy="13"
        rx="10"
        ry="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
      />
      <path
        d="M25 24
           C 19 38, 29 50, 23 64
           C 17 78, 29 90, 23 104
           C 17 118, 29 130, 23 144
           C 19 154, 24 162, 26 170"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M39 24
           C 45 38, 35 50, 41 64
           C 47 78, 35 90, 41 104
           C 47 118, 35 130, 41 144
           C 45 154, 40 162, 38 170"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="20" y="170" width="24" height="16" rx="8" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <line x1="23" y1="186" x2="9" y2="208" />
        <line x1="25" y1="186" x2="14" y2="215" />
        <line x1="27" y1="187" x2="19" y2="206" />
        <line x1="29" y1="187" x2="23" y2="217" />
        <line x1="31" y1="188" x2="28" y2="209" />
        <line x1="33" y1="188" x2="33" y2="218" />
        <line x1="35" y1="187" x2="38" y2="209" />
        <line x1="37" y1="187" x2="42" y2="217" />
        <line x1="39" y1="186" x2="46" y2="206" />
        <line x1="41" y1="186" x2="51" y2="215" />
        <line x1="43" y1="186" x2="56" y2="208" />
      </g>
    </svg>
  );
}
