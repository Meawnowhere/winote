import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";
import ColorSwatchPicker from "@/components/admin/ColorSwatchPicker";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";
import SubmitButton from "@/components/admin/SubmitButton";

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

// Reassigns sort_order 0..n-1 for a product's images in the given id order.
// Used by both "make cover" (move to front) and the left/right nudges below
// so the picture shown first everywhere on the storefront is always the one
// the admin picked, not just whichever happened to upload first.
async function applyImageOrder(supabase, productId, orderedIds) {
  await Promise.all(
    orderedIds.map((imageId, index) =>
      supabase
        .from("product_images")
        .update({ sort_order: index })
        .eq("id", imageId),
    ),
  );
}

async function setCoverImage(productId, imageId) {
  "use server";
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .order("sort_order");

  const ids = (images || []).map((i) => i.id);
  const reordered = [imageId, ...ids.filter((id) => id !== imageId)];
  await applyImageOrder(supabase, productId, reordered);
  redirect(`/admin/products/${productId}`);
}

async function moveImage(productId, imageId, direction) {
  "use server";
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .order("sort_order");

  const ids = (images || []).map((i) => i.id);
  const index = ids.indexOf(imageId);
  const swapWith = direction === "left" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= ids.length) {
    redirect(`/admin/products/${productId}`);
  }
  [ids[index], ids[swapWith]] = [ids[swapWith], ids[index]];
  await applyImageOrder(supabase, productId, ids);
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
            Current images — the first one is the cover shown on the shop and
            product page
          </p>
          <div className="admin-image-strip">
            {images.map((img, i) => (
              <div
                key={img.id}
                className="admin-image-thumb admin-image-existing"
              >
                <img src={img.url} alt="" />
                {i === 0 ? (
                  <span className="admin-image-cover-badge">Cover</span>
                ) : (
                  <span className="admin-image-order-badge">{i + 1}</span>
                )}
                <div className="admin-image-thumb-actions">
                  {i !== 0 && (
                    <form action={setCoverImage.bind(null, id, img.id)}>
                      <button type="submit" title="Make cover" aria-label="Make cover">
                        ★
                      </button>
                    </form>
                  )}
                  {i > 0 && (
                    <form action={moveImage.bind(null, id, img.id, "left")}>
                      <button type="submit" title="Move earlier" aria-label="Move earlier">
                        ‹
                      </button>
                    </form>
                  )}
                  {i < images.length - 1 && (
                    <form action={moveImage.bind(null, id, img.id, "right")}>
                      <button type="submit" title="Move later" aria-label="Move later">
                        ›
                      </button>
                    </form>
                  )}
                  <form action={deleteImage.bind(null, id, img.id)}>
                    <button type="submit" title="Remove" aria-label="Remove image">
                      ×
                    </button>
                  </form>
                </div>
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

        <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
      </form>

      <form action={deleteWithId} style={{ marginTop: "1.5rem" }}>
        <SubmitButton danger pendingLabel="Deleting…">
          Delete product
        </SubmitButton>
      </form>
    </div>
  );
}
