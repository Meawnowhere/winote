import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import AdminProductCatalog from "@/components/AdminProductCatalog";

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select(
      "id, name_en, name_ar, price, is_active, categories(name_en, slug), product_images(url, sort_order)",
    )
    .order("created_at", { ascending: false });
  return (
    <div>
      <div className="admin-title-row">
        <div>
          <p className="admin-eyebrow">Catalog</p>
          <h1 className="admin-title" style={{ marginBottom: 0 }}>
            Products
          </h1>
        </div>
        <Link href="/admin/products/new" className="admin-btn">
          + New product
        </Link>
      </div>
      {!products?.length ? (
        <p className="admin-empty">
          No products yet — add your first one to get started.
        </p>
      ) : (
        <AdminProductCatalog products={products} />
      )}
    </div>
  );
}
