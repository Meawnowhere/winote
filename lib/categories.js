import { createClient } from "@/lib/supabase";

// Categories for the homepage's "shop by collections" section. Add a
// category in /admin/categories (with a photo) and it shows up here
// automatically — no code change needed.
export async function fetchStorefrontCategories() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, image_url")
    .order("name_en", { ascending: true });

  if (error) throw error;
  return data || [];
}
