import { createClient } from "@/lib/supabase";

// Landing-page images the admin can swap from /admin/site-images instead
// of replacing files in /public. Returns a plain { key: url } map, e.g.
// { hero: "...", promo: "..." }. Callers should fall back to the static
// /images/... file for any key missing from the result (empty table,
// not-yet-migrated project, or a failed request).
export async function fetchSiteImages() {
  const supabase = createClient();
  const { data, error } = await supabase.from("site_images").select("key, url");
  if (error) throw error;
  return Object.fromEntries((data || []).map((row) => [row.key, row.url]));
}
