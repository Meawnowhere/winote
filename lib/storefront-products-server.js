import { createClient } from "./supabase-server";

// Server-side twin of fetchStorefrontProducts (storefront-products.js).
// Runs during SSR/on the server, so the HTML that reaches the browser
// already contains the product grid — no client-side fetch-after-mount
// waterfall, no "Loading products..." flash on a fast connection.
export async function fetchStorefrontProductsServer() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id, name_en, name_ar, price, stock, is_active, swatches, created_at,
      categories ( slug ),
      product_images ( url, sort_order )
    `,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load products:", error.message);
    return [];
  }

  return (data || []).map((p) => {
    const images = (p.product_images || []).sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    return {
      id: p.id,
      name: p.name_en,
      nameAr: p.name_ar,
      price: p.price,
      stock: p.stock,
      swatches: p.swatches || [],
      image: images[0]?.url || "/images/p1.jpg",
      hoverImage: images[1]?.url || null,
      collections: p.categories?.slug ? [p.categories.slug] : [],
      addedAt: p.created_at,
    };
  });
}
