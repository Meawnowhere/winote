"use client";

// A small decorative, animated scene for the hero's empty space: a quill
// that gently drifts, a hand-drawn flourish that continuously "writes"
// itself, and a few twinkling sparkles + drifting dust motes. Pure CSS/SVG,
// no images, and it backs off automatically for prefers-reduced-motion.

export default function HeroMagic() {
  return (
    <div className="hero-magic" aria-hidden="true">
      <div className="hm-still-life">
        {/* The real notebook card makes the motion feel like a product photo
            drifting above the paper, rather than a generic illustration. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/customize/notebook-card.jpg" alt="" />
        <span className="hm-still-life-label">made to keep</span>
      </div>
      <span className="hm-pencil" />
      <svg className="hm-flourish" viewBox="0 0 220 90" fill="none">
        <path
          d="M4 70 C 40 20, 70 90, 100 45 C 120 15, 140 55, 165 35 C 180 22, 195 30, 214 12"
          stroke="#b98f5a"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <svg className="hm-quill" viewBox="0 0 64 64" fill="none">
        <path
          d="M50 6 L18 38 L14 50 L26 46 L58 14 Z"
          fill="#d3653c"
          opacity="0.9"
        />
        <path d="M50 6 L58 14 L26 46 L18 38 Z" fill="#20211f" opacity="0.15" />
        <path
          d="M14 50 L10 58"
          stroke="#8a5a3a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <span className="hm-sparkle hm-sparkle-1">✦</span>
      <span className="hm-sparkle hm-sparkle-2">✦</span>
      <span className="hm-sparkle hm-sparkle-3">✧</span>
      <span className="hm-sparkle hm-sparkle-4">✦</span>

      <span className="hm-dust hm-dust-1" />
      <span className="hm-dust hm-dust-2" />
      <span className="hm-dust hm-dust-3" />
    </div>
  );
}
