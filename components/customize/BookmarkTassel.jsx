"use client";

// A chunky tassel: a thick looped cord through the bookmark's punched
// hole, a solid twisted cord (not thin lines), a fat collar knot, and a
// full fanned fringe at the bottom — closer to a real, thick bookmark
// tassel like the reference photo. Pure SVG so it recolors instantly
// from `color` and never needs a new image asset per thread color.
export default function BookmarkTassel({ color = "#bd684b" }) {
  return (
    <svg
      className="custom-bookmark-tassel-svg"
      viewBox="0 0 64 220"
      style={{ color }}
      aria-hidden="true"
    >
      {/* loop through the hole */}
      <ellipse
        cx="32"
        cy="14"
        rx="11"
        ry="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      />
      {/* thick twisted cord — solid shapes instead of thin lines */}
      <path
        d="M22 22
           C 14 40, 32 52, 20 70
           C 10 86, 34 100, 20 118
           C 10 134, 34 148, 22 166"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M42 22
           C 50 40, 32 52, 44 70
           C 54 86, 30 100, 44 118
           C 54 134, 30 148, 42 166"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* fat collar knot */}
      <rect x="14" y="164" width="36" height="24" rx="12" fill="currentColor" />
      {/* full, thick fringe */}
      <g stroke="currentColor" strokeWidth="4.2" strokeLinecap="round">
        <line x1="18" y1="186" x2="6" y2="216" />
        <line x1="21" y1="187" x2="12" y2="220" />
        <line x1="24" y1="188" x2="18" y2="214" />
        <line x1="27" y1="188" x2="23" y2="222" />
        <line x1="30" y1="189" x2="28" y2="212" />
        <line x1="32" y1="189" x2="32" y2="223" />
        <line x1="34" y1="189" x2="36" y2="212" />
        <line x1="37" y1="188" x2="41" y2="222" />
        <line x1="40" y1="188" x2="46" y2="214" />
        <line x1="43" y1="187" x2="52" y2="220" />
        <line x1="46" y1="186" x2="58" y2="216" />
      </g>
    </svg>
  );
}
