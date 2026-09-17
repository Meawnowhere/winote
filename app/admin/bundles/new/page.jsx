import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";
import ColorSwatchPicker from "@/components/admin/ColorSwatchPicker";
import SubmitButton from "@/components/admin/SubmitButton";

async function createBundle(formData) {
  "use server";
  const supabase = await createClient();

  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  const price = Number(formData.get("price"));
  const productIds = formData.getAll("product_ids");
  const swatches = (formData.get("swatches")?.toString() || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  if (!name_en || !name_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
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
      swatches,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const rows = productIds.map((product_id) => ({
    bundle_id: bundle.id,
    product_id,
  }));
  if (rows.length > 0) {
    const { error: itemsError } = await supabase
      .from("bundle_items")
      .insert(rows);
    if (itemsError) throw new Error(itemsError.message);
  }

  // Bundle's own gallery images — first one uploaded is the cover shown on
  // the bundle card and bundle detail page (falls back to image_url, then
  // the first product's photo, if none are uploaded here).
  const images = formData
    .getAll("images")
    .filter((f) => f instanceof File && f.size > 0);
  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const ext = file.name.split(".").pop();
    const path = `${bundle.id}/${Date.now()}-${i}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("bundle-images")
      .upload(path, file);
    if (uploadError) {
      console.error(
        "createBundle: bundle-images storage upload failed — has the 'bundle-images' bucket been created? (see SUPABASE_MIGRATION.sql)",
        uploadError.message,
      );
      continue;
    }
    const {
      data: { publicUrl },
    } = supabase.storage.from("bundle-images").getPublicUrl(path);
    const { error: insertError } = await supabase
      .from("bundle_images")
      .insert({ bundle_id: bundle.id, url: publicUrl, sort_order: i });
    if (insertError) {
      console.error(
        "createBundle: bundle_images insert failed — has the SQL migration in SUPABASE_MIGRATION.sql been run?",
        insertError.message,
      );
    }
  }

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
        <ImageUploadPicker name="images" label="Bundle images" />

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
            <label>Image URL (optional fallback)</label>
            <input
              name="image_url"
              placeholder="Only used if no bundle images are uploaded above"
            />
          </div>
        </div>

        <ColorSwatchPicker name="swatches" />

        <div className="admin-field">
          <label>Take this too</label>
          <p className="admin-empty" style={{ margin: "0 0 0.75rem", padding: 0, textAlign: "left" }}>
            Pick the products included in this bundle — they're also what
            shows in the "Take this too" section on the bundle's page.
          </p>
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

        <SubmitButton pendingLabel="Creating bundle…">
          Create bundle
        </SubmitButton>
      </form>
    </div>
  );
}
