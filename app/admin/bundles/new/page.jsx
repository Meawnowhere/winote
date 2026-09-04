import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function createBundle(formData) {
  "use server";
  const supabase = await createClient();

  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  const price = Number(formData.get("price"));
  const productIds = formData.getAll("product_ids");

  if (!name_en || !name_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
  }
  if (productIds.length < 2) {
    throw new Error("Pick at least 2 products for a bundle.");
  }

  const { data: bundle, error } = await supabase
    .from("bundles")
    .insert({
      name_en,
      name_ar,
      description_en: formData.get("description_en")?.toString() || null,
      description_ar: formData.get("description_ar")?.toString() || null,
      price,
      image_url: formData.get("image_url")?.toString().trim() || null,
      is_active: formData.get("is_active") === "on",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const rows = productIds.map((product_id) => ({
    bundle_id: bundle.id,
    product_id,
  }));
  const { error: itemsError } = await supabase
    .from("bundle_items")
    .insert(rows);
  if (itemsError) throw new Error(itemsError.message);

  redirect("/admin/bundles");
}

export default async function NewBundlePage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, name_en, price")
    .order("name_en");

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">New bundle</h1>

      <form action={createBundle} className="admin-form">
        <div className="admin-form-row">
          <div className="admin-field">
            <label>Name (EN)</label>
            <input name="name_en" required />
          </div>
          <div className="admin-field">
            <label>Name (AR)</label>
            <input name="name_ar" dir="rtl" required />
          </div>
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Description (EN)</label>
            <textarea name="description_en" rows={3} />
          </div>
          <div className="admin-field">
            <label>Description (AR)</label>
            <textarea name="description_ar" dir="rtl" rows={3} />
          </div>
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Bundle price (DA)</label>
            <input name="price" type="number" min="0" step="1" required />
          </div>
          <div className="admin-field">
            <label>Image URL (optional)</label>
            <input
              name="image_url"
              placeholder="/images/p2.jpg or a Supabase storage URL"
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Products in this bundle</label>
          {!products?.length ? (
            <p className="admin-empty">
              No products yet — add some products first.
            </p>
          ) : (
            <div className="admin-checkbox-grid">
              {products.map((p) => (
                <label key={p.id} className="admin-checkbox-row">
                  <input type="checkbox" name="product_ids" value={p.id} />
                  {p.name_en} — {Number(p.price).toLocaleString()} DA
                </label>
              ))}
            </div>
          )}
        </div>

        <label className="admin-checkbox-row">
          <input type="checkbox" name="is_active" defaultChecked />
          Visible on storefront
        </label>

        <button
          type="submit"
          className="admin-btn"
          style={{ justifySelf: "start" }}
        >
          Create bundle
        </button>
      </form>
    </div>
  );
}
