import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ColorSwatchPicker from "@/components/admin/ColorSwatchPicker";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";

async function createProduct(formData) {
  "use server";
  const supabase = await createClient();

  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  const price = Number(formData.get("price"));
  const category_id = formData.get("category_id") || null;
  const swatches = (formData.get("swatches")?.toString() || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  if (!name_en || !name_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
  }

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name_en,
      name_ar,
      description_en: formData.get("description_en")?.toString() || null,
      description_ar: formData.get("description_ar")?.toString() || null,
      price,
      // Inventory is no longer managed from the product form. Keep a generous
      // internal availability value so new products are purchasable.
      stock: 9999,
      category_id,
      swatches,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const images = formData
    .getAll("images")
    .filter((f) => f instanceof File && f.size > 0);
  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const ext = file.name.split(".").pop();
    const path = `${product.id}/${Date.now()}-${i}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file);
    if (!uploadError) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(path);
      await supabase
        .from("product_images")
        .insert({ product_id: product.id, url: publicUrl, sort_order: i });
    }
  }

  redirect("/admin/products");
}

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name_en")
    .order("name_en");

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">New product</h1>

      <form action={createProduct} className="admin-form">
        <ImageUploadPicker name="images" label="Images" />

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

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-field">
            <label>Price (DA)</label>
            <input name="price" type="number" min="0" step="1" required />
          </div>
          <div className="admin-field">
            <label>Category</label>
            <select name="category_id">
              <option value="">— None —</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ColorSwatchPicker name="swatches" />

        <button
          type="submit"
          className="admin-btn"
          style={{ justifySelf: "start" }}
        >
          Create product
        </button>
      </form>
    </div>
  );
}
