import { createClient } from "@/lib/supabase-server";
import BundlesGrid from "@/components/BundlesGrid";

export default async function BundlesPage() {
  const supabase = await createClient();

  const { data: bundles } = await supabase
    .from("bundles")
    .select(
      `
      id, name_en, name_ar, description_en, description_ar, price, image_url,
      bundle_images ( url, sort_order ),
      bundle_items ( product_id, products ( id, name_en, name_ar, product_images ( url ) ) )
    `,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return <BundlesGrid bundles={bundles || []} />;
}
