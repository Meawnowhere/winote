import { readdir } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const HERO_DIR = path.join(process.cwd(), "public", "images", "hero");
const IMAGE_EXT = /\.(jpe?g|png|webp|avif)$/i;

// Reads public/images/hero/ on every request and returns whatever image
// files are sitting there, sorted naturally (1.jpg, 2.jpg, 10.jpg — not
// alphabetically as strings). This is what lets someone just drop photos
// into that folder and have them show up on the homepage with no code
// changes and no admin/Supabase step.
export async function GET() {
  try {
    const files = await readdir(HERO_DIR);
    const images = files
      .filter((name) => IMAGE_EXT.test(name) && !name.startsWith("."))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => `/images/hero/${name}`);
    return NextResponse.json({ images });
  } catch {
    // Folder missing or unreadable — just behave as if it's empty so the
    // homepage falls back gracefully instead of erroring.
    return NextResponse.json({ images: [] });
  }
}
