import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";
import ColorSwatchPicker from "@/components/admin/ColorSwatchPicker";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";

async function updateProduct(id, formData) {
  "use server";
  const supabase = await createClient();

  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  const price = Number(formData.get("price"));
  const swatches = (formData.get("swatches")?.toString() || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  if (!name_en || !name_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
  }

  await supabase
    .from("products")
    .update({
      name_en,
      name_ar,
      description_en: formData.get("description_en")?.toString() || null,
      description_ar: formData.get("description_ar")?.toString() || null,
      price,
      category_id: formData.get("category_id") || null,
      is_active: formData.get("is_active") === "on",
      swatches,
    })
    .eq("id", id);

  const images = formData
    .getAll("images")
    .filter((f) => f instanceof File && f.size > 0);
  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const ext = file.name.split(".").pop();
    const path = `${id}/${Date.now()}-${i}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file);
    if (!uploadError) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(path);
      await supabase
        .from("product_images")
        .insert({ product_id: id, url: publicUrl });
    }
  }

  redirect("/admin/products");
}

async function deleteProduct(id) {
  "use server";
  const supabase = await createClient();
  await supabase.from("products").delete().eq("id", id);
  redirect("/admin/products");
}

async function deleteImage(productId, imageId) {
  "use server";
  const supabase = await createClient();
  await supabase.from("product_images").delete().eq("id", imageId);
  redirect(`/admin/products/${productId}`);
}

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: product }, { data: categories }, { data: images }] =
    await Promise.all([
      supabase.from("products").select("*").eq("id", id).single(),
      supabase.from("categories").select("id, name_en").order("name_en"),
      supabase
        .from("product_images")
        .select("id, url")
        .eq("product_id", id)
        .order("sort_order"),
    ]);

  if (!product) notFound();

  const updateWithId = updateProduct.bind(null, id);
  const deleteWithId = deleteProduct.bind(null, id);

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Edit product</h1>

      {images?.length > 0 && (
        <>
          <p className="admin-section-label" style={{ marginTop: 0 }}>
            Current images
          </p>
          <div className="admin-image-strip">
            {images.map((img) => (
              <div key={img.id} className="admin-image-thumb">
                <img src={img.url} alt="" />
                <form action={deleteImage.bind(null, id, img.id)}>
                  <button type="submit" aria-label="Remove image">
                    ×
                  </button>
                </form>
              </div>
            ))}
          </div>
        </>
      )}

      <form action={updateWithId} className="admin-form">
        <ImageUploadPicker name="images" label="Add more images" />

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Name (EN)</label>
            <input name="name_en" defaultValue={product.name_en} required />
          </div>
          <div className="admin-field">
            <label>Name (AR)</label>
            <input
              name="name_ar"
              dir="rtl"
              defaultValue={product.name_ar}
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
              defaultValue={product.description_en || ""}
            />
          </div>
          <div className="admin-field">
            <label>Description (AR)</label>
            <textarea
              name="description_ar"
              dir="rtl"
              rows={3}
              defaultValue={product.description_ar || ""}
            />
          </div>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-field">
            <label>Price (DA)</label>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              defaultValue={product.price}
              required
            />
          </div>
          <div className="admin-field">
            <label>Category</label>
            <select name="category_id" defaultValue={product.category_id || ""}>
              <option value="">— None —</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ColorSwatchPicker
          name="swatches"
          initialColors={product.swatches || []}
        />

        <label className="admin-checkbox-row">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={product.is_active}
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
          Delete product
        </button>
      </form>
    </div>
  );
}
