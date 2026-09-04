"use client";

import { createClient } from "./supabase";

// Fetches active products from Supabase and maps them into the shape
// components/ProductCard.jsx (and the shop/collections/newest pages) expect.
export async function fetchStorefrontProducts() {
  const supabase = createClient();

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
