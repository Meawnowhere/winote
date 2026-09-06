// Turns an arbitrary hex color (picked freely by an admin in the swatch
// picker) into a readable name, by finding the closest match in a curated
// palette. This is what lets product/thread colors show as "Terracotta"
// instead of "#BD684B" anywhere a customer sees them (product page, cart,
// checkout, order confirmation).

const NAMED_COLORS = [
  { en: "White", ar: "أبيض", hex: "#FFFFFF" },
  { en: "Ivory", ar: "عاجي", hex: "#F5F1E9" },
  { en: "Cream", ar: "كريمي", hex: "#F3E9D2" },
  { en: "Sand", ar: "رملي", hex: "#C9A876" },
  { en: "Beige", ar: "بيج", hex: "#D8C3A5" },
  { en: "Taupe", ar: "أسمر رمادي", hex: "#8B7D6B" },
  { en: "Camel", ar: "جملي", hex: "#C19A6B" },
  { en: "Tan", ar: "بني فاتح", hex: "#D2B48C" },
  { en: "Brown", ar: "بني", hex: "#6B4A33" },
  { en: "Espresso", ar: "بني غامق", hex: "#3B2A20" },
  { en: "Black", ar: "أسود", hex: "#232321" },
  { en: "Charcoal", ar: "فحمي", hex: "#3A3A3A" },
  { en: "Ink", ar: "حبر", hex: "#33415C" },
  { en: "Navy", ar: "كحلي", hex: "#1F2E4A" },
  { en: "Denim", ar: "أزرق جينز", hex: "#3E5C76" },
  { en: "Sky Blue", ar: "أزرق سماوي", hex: "#87CEEB" },
  { en: "Powder Blue", ar: "أزرق فاتح", hex: "#B7D3DE" },
  { en: "Teal", ar: "أزرق مخضر", hex: "#2C7A7B" },
  { en: "Turquoise", ar: "فيروزي", hex: "#40C0C0" },
  { en: "Mint", ar: "نعناعي", hex: "#A8D8C9" },
  { en: "Sage", ar: "مريمي", hex: "#78927C" },
  { en: "Olive", ar: "زيتوني", hex: "#6E7255" },
  { en: "Forest Green", ar: "أخضر غامق", hex: "#2F4F35" },
  { en: "Green", ar: "أخضر", hex: "#4C8C4A" },
  { en: "Lime", ar: "ليموني", hex: "#B7D74A" },
  { en: "Mustard", ar: "خردلي", hex: "#D8A93B" },
  { en: "Gold", ar: "ذهبي", hex: "#C9A227" },
  { en: "Amber", ar: "كهرماني", hex: "#E2A23B" },
  { en: "Yellow", ar: "أصفر", hex: "#F2D24B" },
  { en: "Peach", ar: "خوخي", hex: "#F2B58C" },
  { en: "Apricot", ar: "مشمشي", hex: "#E9985C" },
  { en: "Orange", ar: "برتقالي", hex: "#E07A33" },
  { en: "Rust", ar: "صدئي", hex: "#B0522D" },
  { en: "Terracotta", ar: "طوبي", hex: "#BD684B" },
  { en: "Clay", ar: "طيني", hex: "#A66B57" },
  { en: "Brick", ar: "قرميدي", hex: "#8F3B2E" },
  { en: "Red", ar: "أحمر", hex: "#C63A3A" },
  { en: "Crimson", ar: "قرمزي", hex: "#8E1E2B" },
  { en: "Wine", ar: "نبيذي", hex: "#5E2233" },
  { en: "Blush", ar: "وردي فاتح", hex: "#E8B4B8" },
  { en: "Rose", ar: "وردي", hex: "#C97E8B" },
  { en: "Pink", ar: "زهري", hex: "#E888A6" },
  { en: "Fuchsia", ar: "فوشيا", hex: "#C22E7A" },
  { en: "Magenta", ar: "أرجواني محمر", hex: "#A1306B" },
  { en: "Mauve", ar: "بنفسجي رمادي", hex: "#9B7C8E" },
  { en: "Lilac", ar: "ليلكي", hex: "#B9A6D9" },
  { en: "Lavender", ar: "خزامي", hex: "#C9C0E8" },
  { en: "Purple", ar: "بنفسجي", hex: "#6C4A8E" },
  { en: "Plum", ar: "برقوقي", hex: "#5B3A56" },
  { en: "Grey", ar: "رمادي", hex: "#8A8A85" },
  { en: "Silver", ar: "فضي", hex: "#C3C3BE" },
];

function hexToRgb(hex) {
  const clean = String(hex || "").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return null;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/**
 * Returns the closest named color to a given hex value, e.g.
 * nearestColorName("#bd6a4d") -> { en: "Terracotta", ar: "طوبي", hex: "#BD684B" }
 * Falls back to the raw hex (uppercased) for both languages if the input
 * isn't parseable, so callers always get a safe string to render.
 */
export function nearestColorName(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    const fallback = String(hex || "").toUpperCase();
    return { en: fallback, ar: fallback, hex: fallback };
  }
  let best = NAMED_COLORS[0];
  let bestDistance = Infinity;
  for (const candidate of NAMED_COLORS) {
    const candidateRgb = hexToRgb(candidate.hex);
    const distance =
      (rgb.r - candidateRgb.r) ** 2 +
      (rgb.g - candidateRgb.g) ** 2 +
      (rgb.b - candidateRgb.b) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best;
}
