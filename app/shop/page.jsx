import { fetchStorefrontProductsServer } from "@/lib/storefront-products-server";
import ShopPageClient from "@/components/ShopPageClient";

// Server Component: products are fetched here, on the server, before any
// HTML is sent to the browser. This removes the old client-side
// fetch-after-mount waterfall (empty page -> JS loads -> fetch -> render)
// that was the main cause of "products loading too slow".
//
// NOTE: no `revalidate` export here. fetchStorefrontProductsServer() reads
// cookies() (via the Supabase server client), which forces this route to
// render fresh per request. Combining that with a time-based `revalidate`
// is a contradiction Next.js rejects at runtime — that combination is what
// broke the whole page (navbar included) in the previous version.

export default async function ShopPage() {
  const products = await fetchStorefrontProductsServer();
  return <ShopPageClient initialProducts={products} />;
}
