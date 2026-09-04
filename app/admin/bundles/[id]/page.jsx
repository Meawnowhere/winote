import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";

async function updateBundle(id, formData) {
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

  const { error } = await supabase
    .from("bundles")
    .update({
      name_en,
      name_ar,
      description_en: formData.get("description_en")?.toString() || null,
      description_ar: formData.get("description_ar")?.toString() || null,
      price,
      image_url: formData.get("image_url")?.toString().trim() || null,
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  // Simplest correct way to sync the product list: drop and re-insert.
  await supabase.from("bundle_items").delete().eq("bundle_id", id);
  const rows = productIds.map((product_id) => ({ bundle_id: id, product_id }));
  const { error: itemsError } = await supabase
    .from("bundle_items")
    .insert(rows);
  if (itemsError) throw new Error(itemsError.message);

  redirect("/admin/bundles");
}

async function deleteBundle(id) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.from("bundles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/bundles");
}

export default async function EditBundlePage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: bundle }, { data: products }, { data: bundleItems }] =
    await Promise.all([
      supabase.from("bundles").select("*").eq("id", id).single(),
      supabase.from("products").select("id, name_en, price").order("name_en"),
      supabase.from("bundle_items").select("product_id").eq("bundle_id", id),
    ]);

  if (!bundle) notFound();

  const selectedIds = new Set((bundleItems || []).map((i) => i.product_id));
  const updateWithId = updateBundle.bind(null, id);
  const deleteWithId = deleteBundle.bind(null, id);

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Edit bundle</h1>

      <form action={updateWithId} className="admin-form">
        <div className="admin-form-row">
          <div className="admin-field">
            <label>Name (EN)</label>
            <input name="name_en" defaultValue={bundle.name_en} required />
          </div>
          <div className="admin-field">
            <label>Name (AR)</label>
            <input
              name="name_ar"
              dir="rtl"
              defaultValue={bundle.name_ar}
              required
            />
          </div>
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Description (EN)</label>
            <textarea
              name="description_en"
              rows={3}
              defaultValue={bundle.description_en || ""}
            />
          </div>
          <div className="admin-field">
            <label>Description (AR)</label>
            <textarea
              name="description_ar"
              dir="rtl"
              rows={3}
              defaultValue={bundle.description_ar || ""}
            />
          </div>
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Bundle price (DA)</label>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              defaultValue={bundle.price}
              required
            />
          </div>
          <div className="admin-field">
            <label>Image URL (optional)</label>
            <input name="image_url" defaultValue={bundle.image_url || ""} />
          </div>
        </div>

        <div className="admin-field">
          <label>Products in this bundle</label>
          <div className="admin-checkbox-grid">
            {products?.map((p) => (
              <label key={p.id} className="admin-checkbox-row">
                <input
                  type="checkbox"
                  name="product_ids"
                  value={p.id}
                  defaultChecked={selectedIds.has(p.id)}
                />
                {p.name_en} — {Number(p.price).toLocaleString()} DA
              </label>
            ))}
          </div>
        </div>

        <label className="admin-checkbox-row">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={bundle.is_active}
          />
          Visible on storefront
        </label>

        <button
          type="submit"
          className="admin-btn"
          style={{ justifySelf: "start" }}
        >
          Save changes
        </button>
      </form>

      <form action={deleteWithId} style={{ marginTop: "1.5rem" }}>
        <button type="submit" className="admin-btn danger">
          Delete bundle
        </button>
      </form>
    </div>
  );
}
