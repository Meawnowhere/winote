"use client";

/**
 * Realistic silk bookmark tassel.
 *
 * The drawing is anchored at the punched hole: the point (193, 18) in the
 * viewBox is what sits on top of the bookmark's hole. The cord threads
 * through it, drapes down and to the left, and the tassel hangs clear of the
 * bookmark's edge the way a real one falls — not parked at the bottom.
 *
 * Everything is drawn in `currentColor` so any admin-managed thread colour
 * works. Volume comes from gradient overlays stroked back over the very same
 * paths (via <use>), so the shading lands on the threads themselves and never
 * fills the gaps between them.
 */
export default function BookmarkTassel({ color = "#bd684b" }) {
  return (
    <svg
      className="custom-bookmark-tassel-svg"
      viewBox="0 0 230 400"
      style={{
        color,
        display: "block",
        width: "100%",
        height: "auto",
        overflow: "visible",
      }}
      aria-hidden="true"
    >
      <defs>
        {/* Across the skirt: core shadow at both edges, silk sheen left of
            centre. userSpaceOnUse so one gradient spans every strand. */}
        <linearGradient
          id="bmTasselShade"
          gradientUnits="userSpaceOnUse"
          x1="22" y1="0" x2="76" y2="0"
        >
          <stop offset="0" stopColor="#2b1a12" stopOpacity="0.44" />
          <stop offset="0.18" stopColor="#2b1a12" stopOpacity="0.12" />
          <stop offset="0.36" stopColor="#ffffff" stopOpacity="0.24" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="0.78" stopColor="#2b1a12" stopOpacity="0.20" />
          <stop offset="1" stopColor="#2b1a12" stopOpacity="0.46" />
        </linearGradient>
        {/* Down the skirt: dense and dark under the collar, airy at the tips. */}
        <linearGradient
          id="bmTasselDepth"
          gradientUnits="userSpaceOnUse"
          x1="0" y1="176" x2="0" y2="372"
        >
          <stop offset="0" stopColor="#2b1a12" stopOpacity="0.34" />
          <stop offset="0.24" stopColor="#2b1a12" stopOpacity="0.05" />
          <stop offset="0.8" stopColor="#2b1a12" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient
          id="bmTasselHead"
          gradientUnits="userSpaceOnUse"
          x1="28" y1="0" x2="68" y2="0"
        >
          <stop offset="0" stopColor="#2b1a12" stopOpacity="0.42" />
          <stop offset="0.32" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.62" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#2b1a12" stopOpacity="0.46" />
        </linearGradient>
        <clipPath id="bmTasselHeadClip">
          <path d="M33 184C31.5 161 33 141 38 131Q48 121.5 58 131C63 141 64.5 161 63 184Z" />
        </clipPath>

        {/* The skirt, defined once and re-stroked below for colour + shading. */}
        <g id="bmTasselStrands" fill="none" strokeLinecap="round">
          <path d="M38.2 176C37.2 242.0 29.1 304.8 26.7 341.1" strokeWidth="1.55" opacity="0.74" />
          <path d="M39.0 176C38.2 242.5 29.3 305.7 24.8 342.2" strokeWidth="1.55" opacity="0.63" />
          <path d="M40.1 176C37.8 244.4 30.6 309.4 26.9 347.0" strokeWidth="1.55" opacity="0.63" />
          <path d="M39.5 176C39.2 243.5 32.4 307.6 29.5 344.7" strokeWidth="1.55" opacity="0.77" />
          <path d="M40.5 176C40.5 241.8 34.0 304.3 30.2 340.5" strokeWidth="1.55" opacity="0.78" />
          <path d="M40.8 176C39.8 241.5 35.8 303.8 32.6 339.9" strokeWidth="1.55" opacity="0.71" />
          <path d="M42.3 176C41.1 242.3 35.5 305.3 31.1 341.8" strokeWidth="1.55" opacity="0.71" />
          <path d="M41.6 176C40.6 244.6 38.1 309.8 35.1 347.5" strokeWidth="1.55" opacity="0.79" />
          <path d="M42.2 176C40.9 242.4 37.6 305.5 35.6 342.0" strokeWidth="1.55" opacity="0.72" />
          <path d="M42.8 176C42.0 247.1 37.0 314.6 35.8 353.7" strokeWidth="1.55" opacity="0.68" />
          <path d="M44.5 176C43.6 248.4 40.3 317.2 37.4 357.0" strokeWidth="1.55" opacity="0.77" />
          <path d="M43.8 176C42.9 244.2 39.2 309.0 38.2 346.6" strokeWidth="1.55" opacity="0.64" />
          <path d="M44.4 176C43.9 247.0 42.6 314.5 40.3 353.5" strokeWidth="1.55" opacity="0.73" />
          <path d="M45.6 176C45.8 243.8 41.7 308.2 41.0 345.5" strokeWidth="1.55" opacity="0.66" />
          <path d="M46.4 176C46.2 248.1 43.3 316.6 42.4 356.3" strokeWidth="1.55" opacity="0.64" />
          <path d="M46.0 176C46.4 248.2 44.7 316.8 43.8 356.5" strokeWidth="1.55" opacity="0.69" />
          <path d="M46.7 176C47.2 245.2 45.7 311.0 44.9 349.0" strokeWidth="1.55" opacity="0.68" />
          <path d="M48.3 176C47.2 245.7 45.9 311.9 46.2 350.3" strokeWidth="1.55" opacity="0.70" />
          <path d="M48.4 176C48.7 247.9 48.8 316.1 48.2 355.7" strokeWidth="1.55" opacity="0.75" />
          <path d="M48.3 176C49.3 248.5 47.2 317.3 48.4 357.2" strokeWidth="1.55" opacity="0.77" />
          <path d="M49.4 176C49.6 250.1 51.0 320.5 50.8 361.3" strokeWidth="1.55" opacity="0.83" />
          <path d="M50.3 176C51.0 249.0 53.6 318.4 53.4 358.5" strokeWidth="1.55" opacity="0.82" />
          <path d="M50.4 176C50.6 246.5 53.9 313.5 55.0 352.3" strokeWidth="1.55" opacity="0.76" />
          <path d="M50.5 176C50.8 247.8 55.4 315.9 56.4 355.4" strokeWidth="1.55" opacity="0.75" />
          <path d="M51.5 176C52.2 248.3 54.5 316.9 55.7 356.7" strokeWidth="1.55" opacity="0.67" />
          <path d="M52.4 176C52.0 248.5 55.8 317.3 57.8 357.2" strokeWidth="1.55" opacity="0.78" />
          <path d="M52.3 176C53.8 246.5 56.7 313.5 59.0 352.3" strokeWidth="1.55" opacity="0.77" />
          <path d="M52.9 176C53.4 246.7 58.7 313.8 60.6 352.7" strokeWidth="1.55" opacity="0.69" />
          <path d="M53.3 176C55.1 246.4 59.1 313.2 62.1 351.9" strokeWidth="1.55" opacity="0.66" />
          <path d="M54.3 176C55.0 244.0 58.7 308.5 61.1 345.9" strokeWidth="1.55" opacity="0.81" />
          <path d="M55.6 176C55.4 241.1 61.1 303.0 62.5 338.8" strokeWidth="1.55" opacity="0.75" />
          <path d="M55.2 176C55.2 242.1 63.0 305.0 64.9 341.3" strokeWidth="1.55" opacity="0.67" />
          <path d="M55.6 176C56.8 243.0 63.0 306.7 64.8 343.5" strokeWidth="1.55" opacity="0.84" />
          <path d="M56.9 176C57.7 242.4 64.2 305.6 66.2 342.1" strokeWidth="1.55" opacity="0.66" />
          <path d="M56.8 176C58.5 242.6 65.1 305.8 68.6 342.4" strokeWidth="1.55" opacity="0.80" />
          <path d="M58.3 176C59.3 244.1 66.5 308.9 69.2 346.3" strokeWidth="1.55" opacity="0.83" />
          <path d="M38.9 176C37.0 246.6 28.8 313.6 26.3 352.4" strokeWidth="1.15" opacity="0.97" />
          <path d="M38.4 176C36.7 246.7 28.5 313.9 24.3 352.8" strokeWidth="1.15" opacity="0.99" />
          <path d="M39.3 176C38.8 242.3 30.3 305.4 26.4 341.9" strokeWidth="1.15" opacity="0.93" />
          <path d="M39.1 176C38.5 247.3 31.9 315.1 27.5 354.3" strokeWidth="1.15" opacity="0.96" />
          <path d="M40.2 176C38.7 247.7 32.6 315.9 28.6 355.3" strokeWidth="1.15" opacity="1.00" />
          <path d="M40.6 176C39.2 246.5 33.9 313.5 32.9 352.3" strokeWidth="1.15" opacity="0.95" />
          <path d="M40.2 176C39.0 246.1 33.4 312.6 30.2 351.1" strokeWidth="1.15" opacity="0.99" />
          <path d="M41.0 176C40.4 245.2 35.6 310.9 33.3 349.0" strokeWidth="1.15" opacity="0.94" />
          <path d="M41.9 176C40.7 249.1 35.0 318.5 32.5 358.7" strokeWidth="1.15" opacity="0.94" />
          <path d="M42.7 176C41.0 246.2 37.0 313.0 33.4 351.6" strokeWidth="1.15" opacity="0.92" />
          <path d="M42.6 176C41.3 246.3 36.4 313.0 35.6 351.6" strokeWidth="1.15" opacity="0.95" />
          <path d="M43.4 176C41.7 248.2 37.5 316.8 35.5 356.6" strokeWidth="1.15" opacity="0.98" />
          <path d="M44.0 176C43.5 247.4 40.3 315.3 38.6 354.6" strokeWidth="1.15" opacity="1.00" />
          <path d="M44.2 176C43.4 248.4 41.4 317.1 39.3 356.9" strokeWidth="1.15" opacity="0.98" />
          <path d="M44.5 176C44.0 247.8 39.1 316.0 37.5 355.5" strokeWidth="1.15" opacity="0.92" />
          <path d="M45.0 176C45.5 245.6 41.1 311.7 40.1 349.9" strokeWidth="1.15" opacity="0.91" />
          <path d="M44.8 176C44.1 246.4 42.4 313.4 42.9 352.1" strokeWidth="1.15" opacity="0.95" />
          <path d="M45.2 176C45.7 250.4 42.7 321.2 43.4 362.1" strokeWidth="1.15" opacity="0.94" />
          <path d="M46.5 176C46.0 248.3 44.8 317.0 43.2 356.7" strokeWidth="1.15" opacity="0.97" />
          <path d="M46.4 176C45.3 247.2 45.1 314.9 44.0 354.1" strokeWidth="1.15" opacity="0.92" />
          <path d="M47.5 176C47.3 248.5 44.0 317.4 44.3 357.3" strokeWidth="1.15" opacity="0.95" />
          <path d="M46.7 176C47.5 249.3 46.5 318.8 45.1 359.1" strokeWidth="1.15" opacity="0.92" />
          <path d="M47.8 176C48.4 250.5 46.1 321.3 47.1 362.2" strokeWidth="1.15" opacity="0.94" />
          <path d="M48.4 176C48.6 250.6 48.7 321.5 49.2 362.6" strokeWidth="1.15" opacity="0.98" />
          <path d="M48.7 176C49.4 246.8 48.8 314.0 48.8 353.0" strokeWidth="1.15" opacity="0.97" />
          <path d="M49.5 176C50.3 248.0 50.5 316.4 49.9 356.1" strokeWidth="1.15" opacity="0.94" />
          <path d="M49.7 176C49.6 246.1 49.5 312.7 50.3 351.3" strokeWidth="1.15" opacity="0.95" />
          <path d="M50.6 176C51.0 250.2 51.9 320.8 52.3 361.6" strokeWidth="1.15" opacity="0.98" />
          <path d="M49.7 176C50.8 249.8 52.1 320.0 54.5 360.6" strokeWidth="1.15" opacity="0.91" />
          <path d="M50.4 176C50.7 250.2 54.4 320.8 55.6 361.6" strokeWidth="1.15" opacity="0.97" />
          <path d="M51.0 176C52.5 249.1 56.3 318.6 57.3 358.9" strokeWidth="1.15" opacity="0.97" />
          <path d="M51.4 176C52.7 245.5 53.7 311.5 55.3 349.7" strokeWidth="1.15" opacity="0.90" />
          <path d="M51.9 176C51.7 246.8 55.1 314.0 56.4 352.9" strokeWidth="1.15" opacity="0.94" />
          <path d="M52.4 176C53.7 247.6 58.0 315.7 58.6 355.1" strokeWidth="1.15" opacity="0.94" />
          <path d="M52.4 176C52.4 245.8 57.6 312.0 60.5 350.4" strokeWidth="1.15" opacity="0.93" />
          <path d="M52.9 176C52.9 248.7 58.3 317.7 60.4 357.7" strokeWidth="1.15" opacity="0.98" />
          <path d="M53.9 176C55.3 246.1 58.3 312.8 59.7 351.3" strokeWidth="1.15" opacity="0.95" />
          <path d="M54.5 176C55.5 248.1 59.1 316.6 61.4 356.3" strokeWidth="1.15" opacity="0.93" />
          <path d="M54.1 176C55.3 246.0 58.3 312.5 61.0 351.0" strokeWidth="1.15" opacity="0.95" />
          <path d="M55.4 176C56.3 248.1 60.7 316.7 63.5 356.4" strokeWidth="1.15" opacity="0.92" />
          <path d="M55.9 176C57.0 245.1 62.7 310.8 66.5 348.8" strokeWidth="1.15" opacity="0.94" />
          <path d="M56.6 176C58.4 244.1 65.1 308.8 67.3 346.3" strokeWidth="1.15" opacity="0.92" />
          <path d="M56.5 176C57.2 245.6 65.1 311.6 68.2 349.9" strokeWidth="1.15" opacity="0.94" />
          <path d="M57.3 176C57.9 245.1 65.5 310.8 68.9 348.8" strokeWidth="1.15" opacity="0.91" />
          <path d="M57.7 176C59.2 243.4 63.7 307.3 67.4 344.4" strokeWidth="1.15" opacity="0.97" />
          <path d="M58.1 176C59.4 243.3 64.6 307.3 68.0 344.3" strokeWidth="1.15" opacity="0.90" />
          <path d="M38.5 176C37.6 243.0 30.8 306.6 26.3 343.4" strokeWidth="0.85" opacity="0.87" />
          <path d="M38.7 176C38.5 244.8 30.7 310.1 27.5 347.9" strokeWidth="0.85" opacity="0.73" />
          <path d="M40.5 176C39.3 244.3 30.8 309.3 28.6 346.9" strokeWidth="0.85" opacity="0.78" />
          <path d="M41.0 176C40.3 248.1 35.4 316.6 32.6 356.2" strokeWidth="0.85" opacity="0.64" />
          <path d="M40.8 176C40.7 244.9 34.4 310.3 31.0 348.2" strokeWidth="0.85" opacity="0.64" />
          <path d="M42.0 176C41.3 244.2 36.5 309.1 35.0 346.6" strokeWidth="0.85" opacity="0.72" />
          <path d="M42.6 176C42.4 249.2 38.3 318.7 36.4 358.9" strokeWidth="0.85" opacity="0.64" />
          <path d="M43.3 176C42.4 245.3 39.2 311.1 38.7 349.2" strokeWidth="0.85" opacity="0.66" />
          <path d="M44.8 176C44.4 247.2 42.2 314.7 40.1 353.9" strokeWidth="0.85" opacity="0.69" />
          <path d="M44.7 176C43.6 249.6 43.4 319.5 41.6 360.0" strokeWidth="0.85" opacity="0.60" />
          <path d="M46.1 176C46.2 250.4 43.1 321.0 43.2 361.9" strokeWidth="0.85" opacity="0.75" />
          <path d="M47.0 176C47.2 249.0 45.2 318.4 44.6 358.6" strokeWidth="0.85" opacity="0.73" />
          <path d="M47.6 176C47.6 251.0 46.8 322.2 48.2 363.5" strokeWidth="0.85" opacity="0.72" />
          <path d="M48.8 176C49.1 246.9 48.4 314.4 47.8 353.4" strokeWidth="0.85" opacity="0.69" />
          <path d="M49.3 176C49.5 250.2 52.0 320.7 52.0 361.6" strokeWidth="0.85" opacity="0.88" />
          <path d="M50.4 176C51.4 248.4 52.5 317.2 52.8 357.0" strokeWidth="0.85" opacity="0.82" />
          <path d="M50.3 176C50.7 248.6 51.4 317.5 53.0 357.5" strokeWidth="0.85" opacity="0.66" />
          <path d="M52.1 176C52.7 249.3 56.4 318.9 56.2 359.3" strokeWidth="0.85" opacity="0.80" />
          <path d="M51.5 176C52.8 249.7 55.5 319.8 58.3 360.4" strokeWidth="0.85" opacity="0.61" />
          <path d="M52.3 176C52.4 245.8 58.1 312.1 60.8 350.5" strokeWidth="0.85" opacity="0.84" />
          <path d="M54.1 176C55.7 248.1 59.5 316.7 63.4 356.4" strokeWidth="0.85" opacity="0.60" />
          <path d="M55.0 176C55.5 244.4 60.2 309.4 62.8 347.1" strokeWidth="0.85" opacity="0.75" />
          <path d="M55.2 176C55.2 244.3 59.4 309.2 62.4 346.8" strokeWidth="0.85" opacity="0.72" />
          <path d="M55.6 176C57.0 245.1 63.6 310.8 67.7 348.8" strokeWidth="0.85" opacity="0.61" />
          <path d="M56.3 176C56.9 243.5 64.9 307.6 67.0 344.7" strokeWidth="0.85" opacity="0.60" />
          <path d="M57.5 176C58.1 245.3 64.4 311.1 68.7 349.2" strokeWidth="0.85" opacity="0.65" />
        </g>
      </defs>

      {/* ------------------------------------------------- cord and loop -- */}
      <g fill="none" strokeLinecap="round">
        {/* The bight passing through the punched hole. */}
        <path d="M189 22C183 10 193 2 200 5C208 8 209 18 202 23" stroke="currentColor" strokeWidth="3.8" />
        <path d="M188.4 20.6C183 9.4 192.6 2 199.4 4.6" stroke="#ffffff" strokeWidth="1" opacity="0.32" />
        {/* Two plies falling away from the hole to the tassel head. */}
        <path d="M194 24C173 63 95 65 51 129" stroke="currentColor" strokeWidth="3.4" opacity="0.9" />
        <path d="M191 21C170 60 92 62 48 126" stroke="currentColor" strokeWidth="4.4" />
        <g stroke="#2b1a12" strokeWidth="0.9" opacity="0.2">
          <path d="M191.9 23.3L187.5 23.2" />
          <path d="M189.0 27.7L184.6 27.1" />
          <path d="M185.6 31.8L181.3 30.8" />
          <path d="M181.7 35.7L177.6 34.3" />
          <path d="M177.5 39.3L173.4 37.6" />
          <path d="M172.9 42.7L168.9 40.8" />
          <path d="M167.9 45.9L164.1 43.8" />
          <path d="M162.7 49.0L158.9 46.8" />
          <path d="M157.2 52.0L153.5 49.7" />
          <path d="M151.4 55.0L147.8 52.6" />
          <path d="M145.5 57.9L141.8 55.4" />
          <path d="M139.4 60.8L135.7 58.4" />
          <path d="M133.1 63.8L129.5 61.4" />
          <path d="M126.7 66.9L123.1 64.5" />
          <path d="M120.3 70.1L116.6 67.7" />
          <path d="M113.8 73.4L110.1 71.1" />
          <path d="M107.3 77.0L103.5 74.7" />
          <path d="M100.8 80.7L97.0 78.6" />
          <path d="M94.3 84.7L90.4 82.7" />
          <path d="M87.9 89.0L84.0 87.2" />
          <path d="M81.7 93.6L77.6 91.9" />
          <path d="M75.5 98.6L71.4 97.1" />
          <path d="M69.5 103.9L65.3 102.7" />
          <path d="M63.7 109.7L59.4 108.7" />
          <path d="M58.1 115.9L53.8 115.2" />
          <path d="M52.8 122.6L48.4 122.1" />
        </g>
        <path d="M190 19.6C169 58.6 91 60.6 47 124.6" stroke="#ffffff" strokeWidth="1" opacity="0.3" />
        <path d="M195.4 25.6C174.4 64.6 96.4 66.6 52.4 130.6" stroke="#2b1a12" strokeWidth="1.1" opacity="0.18" />
      </g>

      {/* ------------------------------------------------------- the skirt */}
      <use href="#bmTasselStrands" stroke="currentColor" />
      <use href="#bmTasselStrands" stroke="url(#bmTasselShade)" />
      <use href="#bmTasselStrands" stroke="url(#bmTasselDepth)" />
      {/* Loose strands that keep the silhouette from reading as a clean cone. */}
      <g stroke="currentColor" fill="none" strokeLinecap="round">
          <path d="M38.0 176C33.9 248 22.5 326 17.6 363.4" strokeWidth="0.8" opacity="0.62" />
          <path d="M56.5 176C59.9 248 71.3 326 73.3 370.0" strokeWidth="0.8" opacity="0.62" />
          <path d="M56.5 176C59.9 248 77.2 326 73.6 372.1" strokeWidth="0.8" opacity="0.62" />
          <path d="M58.0 176C61.6 248 75.3 326 76.2 365.7" strokeWidth="0.8" opacity="0.62" />
          <path d="M43.0 176C41.0 248 35.6 326 32.9 372.9" strokeWidth="0.8" opacity="0.62" />
          <path d="M38.0 176C34.3 248 16.6 326 19.3 361.5" strokeWidth="0.8" opacity="0.62" />
      </g>
      {/* Individual threads catching the light. */}
      <g stroke="#ffffff" fill="none" strokeLinecap="round">
          <path d="M40.6 176C38.9 245.0 35.6 310.6 32.4 348.6" strokeWidth="0.9" opacity="0.21" />
          <path d="M41.3 176C39.9 249.0 36.6 318.4 34.4 358.5" strokeWidth="0.9" opacity="0.26" />
          <path d="M42.3 176C41.2 249.4 37.8 319.1 36.9 359.5" strokeWidth="0.9" opacity="0.15" />
          <path d="M43.5 176C42.2 247.4 41.3 315.2 39.7 354.5" strokeWidth="0.9" opacity="0.22" />
          <path d="M45.4 176C45.4 248.8 43.6 318.0 42.8 358.0" strokeWidth="0.9" opacity="0.15" />
          <path d="M46.3 176C46.7 247.6 45.8 315.6 44.4 355.0" strokeWidth="0.9" opacity="0.13" />
          <path d="M47.0 176C47.1 249.9 46.1 320.1 45.6 360.7" strokeWidth="0.9" opacity="0.26" />
          <path d="M48.4 176C49.0 247.7 48.5 315.9 48.2 355.4" strokeWidth="0.9" opacity="0.13" />
      </g>

      {/* ------------------------------------------ crown and wrapped neck */}
      <path d="M33 184C31.5 161 33 141 38 131Q48 121.5 58 131C63 141 64.5 161 63 184Z" fill="currentColor" />
      <g clipPath="url(#bmTasselHeadClip)" fill="none" stroke="#2b1a12" strokeWidth="0.8" opacity="0.22">
        <path d="M36 126C34 146 33 164 33 186" />
        <path d="M42 122C41 143 40 163 40 186" />
        <path d="M48 121C48 142 48 162 48 186" />
        <path d="M54 122C55 143 56 163 56 186" />
        <path d="M60 126C62 146 63 164 63 186" />
      </g>
      <path d="M33 184C31.5 161 33 141 38 131Q48 121.5 58 131C63 141 64.5 161 63 184Z" fill="url(#bmTasselHead)" />

      {/* The thread collar binding the skirt to the cord. */}
      <path d="M32.5 153Q48 148 63.5 153C65.2 161.5 65.2 171 63.5 179.5Q48 185 32.5 179.5C30.8 171 30.8 161.5 32.5 153Z" fill="currentColor" />
      <g fill="none" stroke="#2b1a12" strokeWidth="1" opacity="0.28">
        <path d="M31.7 158.6Q48 154 64.3 158.6" />
        <path d="M31.4 165Q48 160.4 64.6 165" />
        <path d="M31.5 171.4Q48 166.8 64.5 171.4" />
        <path d="M32 177.8Q48 173.2 64 177.8" />
      </g>
      <g fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.3">
        <path d="M37 156Q48 152 59 156" />
        <path d="M36.6 168.4Q48 163.8 59.4 168.4" />
      </g>
      <path d="M32.5 153Q48 148 63.5 153C65.2 161.5 65.2 171 63.5 179.5Q48 185 32.5 179.5C30.8 171 30.8 161.5 32.5 153Z" fill="url(#bmTasselHead)" />
    </svg>
  );
}
