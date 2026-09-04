import { fetchStorefrontProductsServer } from "@/lib/storefront-products-server";
import NewestPageClient from "@/components/NewestPageClient";

// No `revalidate` export: this route reads cookies() (via the Supabase
// server client), which forces per-request rendering. Mixing that with
// time-based revalidate crashes the route on Next.js 16.

export default async function NewestPage() {
  const products = await fetchStorefrontProductsServer();
  // fetchStorefrontProductsServer already orders by created_at desc.
  return <NewestPageClient initialProducts={products.slice(0, 8)} />;
}
