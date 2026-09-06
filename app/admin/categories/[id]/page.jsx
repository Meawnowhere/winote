import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";

async function updateCategory(id, formData) {
  "use server";
  const supabase = await createClient();

  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  if (!name_en || !name_ar) throw new Error("Please fill in both names.");

  const slug = name_en.toLowerCase().trim().replace(/\s+/g, "-");

  const { error } = await supabase
    .from("categories")
    .update({ name_en, name_ar, slug })
    .eq("id", id);

  if (error) throw new Error(error.message);

  const image = formData.getAll("image").find((f) => f instanceof File && f.size > 0);
  if (image) {
    const ext = image.name.split(".").pop();
    const path = `categories/${id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, image);
    if (!uploadError) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(path);
      await supabase.from("categories").update({ image_url: publicUrl }).eq("id", id);
    }
  }

  redirect("/admin/categories");
}

async function deleteCategory(id, formData) {
  "use server";
  const supabase = await createClient();

  // Unassign any products in this category rather than deleting them.
  await supabase
    .from("products")
    .update({ category_id: null })
    .eq("category_id", id);

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);

  redirect("/admin/categories");
}

export default async function EditCategoryPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: category } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, image_url, products(count)")
    .eq("id", id)
    .single();

  if (!category) notFound();

  const updateWithId = updateCategory.bind(null, id);
  const deleteWithId = deleteCategory.bind(null, id);
  const productCount = category.products?.[0]?.count ?? 0;

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Edit category</h1>

      <form
        action={updateWithId}
        className="admin-form-row"
        style={{ maxWidth: 420 }}
      >
        <div className="admin-field">
          <label>Name (EN)</label>
          <input name="name_en" defaultValue={category.name_en} required />
        </div>
        <div className="admin-field">
          <label>Name (AR)</label>
          <input
            name="name_ar"
            dir="rtl"
            defaultValue={category.name_ar}
            required
          />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          {category.image_url && (
            <img
              src={category.image_url}
              alt=""
              style={{
                width: "4.5rem",
                height: "4.5rem",
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: "0.6rem",
                display: "block",
              }}
            />
          )}
          <ImageUploadPicker
            name="image"
            label={
              category.image_url
                ? "Replace photo (shown on the homepage)"
                : "Photo (shown on the homepage)"
            }
          />
        </div>
        <button
          type="submit"
          className="admin-btn"
          style={{ gridColumn: "1 / -1", justifySelf: "start" }}
        >
          Save changes
        </button>
      </form>

      <form action={deleteWithId} style={{ marginTop: "1.5rem" }}>
        <button type="submit" className="admin-btn danger">
          Delete category
          {productCount > 0
            ? ` (${productCount} product${productCount > 1 ? "s" : ""} will be unassigned)`
            : ""}
        </button>
      </form>
    </div>
  );
}
