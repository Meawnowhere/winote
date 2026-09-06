import ProductCustomizer from "@/components/customize/ProductCustomizer";
import { createClient } from "@/lib/supabase-server";

export const metadata = { title: "Build Your Own Bookmark | Winote" };

export default async function CustomizeBookmarkPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("thread_colors")
    .select("id, label_en, label_ar, hex")
    .order("created_at", { ascending: true });

  // Shaped to match what ProductCustomizer already expects internally.
  // If the table is empty or the query fails for any reason,
  // ProductCustomizer falls back to its own built-in defaults, so the
  // bookmark builder still works before this table has been seeded.
  const threadColors = (data || []).map((c) => ({
    id: c.id,
    labelEn: c.label_en,
    labelAr: c.label_ar,
    value: c.hex,
  }));

  return <ProductCustomizer productKey="bookmark" threadColors={threadColors} />;
}
