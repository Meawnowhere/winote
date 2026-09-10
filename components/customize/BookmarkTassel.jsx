"use client";

// A thick tassel that starts at the bookmark hole and hangs outside the
// bookmark instead of floating down its centre. Pure SVG means it recolors
// instantly without another asset for every thread color.
export default function BookmarkTassel({ color = "#bd684b" }) {
  return (
    <svg
      className="custom-bookmark-tassel-svg"
      viewBox="0 0 92 260"
      style={{ color }}
      aria-hidden="true"
    >
      <ellipse
        cx="46"
        cy="16"
        rx="15"
        ry="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.2"
      />
      <path
        d="M36 29 C 29 45, 39 57, 35 70 C 31 79, 35 86, 39 94"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path
        d="M56 29 C 63 45, 53 57, 57 70 C 61 79, 57 86, 53 94"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <rect x="30" y="91" width="32" height="23" rx="10" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
        <line x1="33" y1="111" x2="15" y2="242" />
        <line x1="37" y1="112" x2="25" y2="250" />
        <line x1="41" y1="113" x2="35" y2="241" />
        <line x1="45" y1="113" x2="45" y2="254" />
        <line x1="49" y1="113" x2="54" y2="244" />
        <line x1="53" y1="112" x2="64" y2="250" />
        <line x1="58" y1="111" x2="76" y2="242" />
      </g>
    </svg>
  );
}
