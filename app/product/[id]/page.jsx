import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import ProductDetailClient from "@/components/ProductDetailClient";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: productRow } = await supabase
    .from("products")
    .select(
      `
      id, name_en, name_ar, description_en, description_ar, price, stock, category_id, swatches,
      categories ( name_en, name_ar ),
      product_images ( url, sort_order )
    `,
    )
    .eq("id", id)
    .single();

  if (!productRow) notFound();

  const images = (productRow.product_images || [])
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((img) => img.url);

  const product = {
    id: productRow.id,
    name_en: productRow.name_en,
    name_ar: productRow.name_ar,
    description_en: productRow.description_en,
    description_ar: productRow.description_ar,
    price: productRow.price,
    stock: productRow.stock,
    category_name_en: productRow.categories?.name_en,
    category_name_ar: productRow.categories?.name_ar,
    swatches: Array.isArray(productRow.swatches) ? productRow.swatches : [],
    images,
  };

  // 1) Is this product part of an active bundle? If so, suggest that bundle.
  const { data: bundleLink } = await supabase
    .from("bundle_items")
    .select(
      "bundle_id, bundles ( id, name_en, name_ar, description_en, description_ar, price, image_url, is_active )",
    )
    .eq("product_id", id)
    .limit(10);

  const activeBundle = (bundleLink || [])
    .map((row) => row.bundles)
    .find((b) => b && b.is_active);

  let suggestion = null;

  if (activeBundle) {
    suggestion = { type: "bundle", bundle: activeBundle };
  } else {
    // 2) Fallback: "Complete your setup with these" — other active products,
    // preferring the same category, excluding this one.
    let fallbackQuery = supabase
      .from("products")
      .select("id, name_en, name_ar, price, product_images ( url, sort_order )")
      .neq("id", id)
      .limit(4);

    if (productRow.category_id) {
      fallbackQuery = fallbackQuery.eq("category_id", productRow.category_id);
    }

    let { data: fallbackProducts } = await fallbackQuery;

    // If the same category didn't have enough products, top up with any others.
    if (!fallbackProducts || fallbackProducts.length < 4) {
      const excludeIds = [id, ...(fallbackProducts || []).map((p) => p.id)];
      const { data: extra } = await supabase
        .from("products")
        .select(
          "id, name_en, name_ar, price, product_images ( url, sort_order )",
        )
        .not("id", "in", `(${excludeIds.join(",")})`)
        .limit(4 - (fallbackProducts?.length || 0));
      fallbackProducts = [...(fallbackProducts || []), ...(extra || [])];
    }

    suggestion = {
      type: "fallback",
      products: (fallbackProducts || []).map((p) => ({
        id: p.id,
        name_en: p.name_en,
        name_ar: p.name_ar,
        price: p.price,
        image:
          (p.product_images || []).sort(
            (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
          )[0]?.url || null,
      })),
    };
  }

  return <ProductDetailClient product={product} suggestion={suggestion} />;
}
