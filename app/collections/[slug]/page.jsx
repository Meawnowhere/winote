import { fetchStorefrontProductsServer } from "@/lib/storefront-products-server";
import CollectionPageClient from "@/components/CollectionPageClient";

// No `revalidate` export: this route reads cookies() (via the Supabase
// server client), which forces per-request rendering. Mixing that with
// time-based revalidate crashes the route on Next.js 16.

export default async function CollectionPage({ params }) {
  const { slug } = await params;
  const products = await fetchStorefrontProductsServer();
  return <CollectionPageClient slug={slug} initialProducts={products} />;
}
