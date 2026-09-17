import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import BundleDetailClient from "@/components/BundleDetailClient";

export default async function BundleDetailPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: bundleRow, error: bundleError } = await supabase
    .from("bundles")
    .select(
      `
      id, name_en, name_ar, description_en, description_ar, price, image_url, is_active, swatches,
      bundle_items ( product_id, products ( id, name_en, name_ar, price, product_images ( url, sort_order ) ) )
    `,
    )
    .eq("id", id)
    .single();

  if (bundleError || !bundleRow || !bundleRow.is_active) notFound();

  // Bundle gallery images live in their own table/query — kept separate from
  // the query above so that if the "bundle_images" table hasn't been created
  // yet (see SUPABASE_MIGRATION.sql), the whole page doesn't 404. It just
  // falls back to image_url / the first product's photo instead.
  let bundleImages = [];
  try {
    const { data, error } = await supabase
      .from("bundle_images")
      .select("url, sort_order")
      .eq("bundle_id", id)
      .order("sort_order");
    if (error) throw error;
    bundleImages = data || [];
  } catch (err) {
    console.error(
      "BundleDetailPage: could not load bundle_images (has the migration in SUPABASE_MIGRATION.sql been run?)",
      err?.message || err,
    );
  }

  const galleryImages = bundleImages
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((img) => img.url);

  const firstProductImage = (bundleRow.bundle_items || [])
    .map((bi) =>
      (bi.products?.product_images || []).sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      )[0]?.url,
    )
    .find(Boolean);

  const images = galleryImages.length
    ? galleryImages
    : [bundleRow.image_url, firstProductImage].filter(Boolean);

  const bundle = {
    id: bundleRow.id,
    name_en: bundleRow.name_en,
    name_ar: bundleRow.name_ar,
    description_en: bundleRow.description_en,
    description_ar: bundleRow.description_ar,
    price: bundleRow.price,
    images,
    swatches: Array.isArray(bundleRow.swatches) ? bundleRow.swatches : [],
  };

  // "Take this too" is exactly the admin's "Products in this bundle" list.
  const products = (bundleRow.bundle_items || [])
    .map((bi) => bi.products)
    .filter(Boolean)
    .map((p) => ({
      id: p.id,
      name_en: p.name_en,
      name_ar: p.name_ar,
      price: p.price,
      image:
        (p.product_images || []).sort(
          (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
        )[0]?.url || null,
    }));

  return <BundleDetailClient bundle={bundle} products={products} />;
}
