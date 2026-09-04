import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";

async function updateDigitalProduct(id, formData) {
  "use server";
  const supabase = await createClient();

  const title_en = formData.get("title_en")?.toString().trim();
  const title_ar = formData.get("title_ar")?.toString().trim();
  const price = Number(formData.get("price") || 0);

  if (!title_en || !title_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
  }

  const updates = {
    title_en,
    title_ar,
    description_en: formData.get("description_en")?.toString() || null,
    description_ar: formData.get("description_ar")?.toString() || null,
    price,
    category: formData.get("category")?.toString().trim() || null,
    tag: formData.get("tag")?.toString().trim() || null,
  };

  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error: uploadError } = await supabase.storage
      .from("digital-files")
      .upload(path, file);
    if (!uploadError) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("digital-files").getPublicUrl(path);
      updates.file_url = publicUrl;
    }
  }

  const coverImage = formData.get("cover_image");
  if (coverImage instanceof File && coverImage.size > 0) {
    const imgExt = coverImage.name.split(".").pop();
    const imgPath = `digital/${Date.now()}-cover.${imgExt}`;
    const { error: imgError } = await supabase.storage
      .from("product-images")
      .upload(imgPath, coverImage);
    if (!imgError) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(imgPath);
      updates.image_url = publicUrl;
    }
  }

  await supabase.from("digital_products").update(updates).eq("id", id);
  redirect("/admin/digital-downloads");
}

async function deleteDigitalProduct(id) {
  "use server";
  const supabase = await createClient();
  await supabase.from("digital_products").delete().eq("id", id);
  redirect("/admin/digital-downloads");
}

export default async function EditDigitalDownloadPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase
    .from("digital_products")
    .select("*")
    .eq("id", id)
    .single();
  if (!item) notFound();

  const updateWithId = updateDigitalProduct.bind(null, id);
  const deleteWithId = deleteDigitalProduct.bind(null, id);

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Edit digital download</h1>

      {item.image_url && (
        <div className="admin-image-strip">
          <div className="admin-image-thumb">
            <img src={item.image_url} alt="" />
          </div>
        </div>
      )}

      <p className="admin-muted-line" style={{ marginBottom: "1.5rem" }}>
        Current file:{" "}
        <a href={item.file_url} target="_blank" rel="noreferrer">
          {item.file_url.split("/").pop()}
        </a>
      </p>

      <form action={updateWithId} className="admin-form">
        <div className="admin-field">
          <label>Replace cover image (optional)</label>
          <input type="file" name="cover_image" accept="image/*" />
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Title (EN)</label>
            <input name="title_en" defaultValue={item.title_en} required />
          </div>
          <div className="admin-field">
            <label>Title (AR)</label>
            <input
              name="title_ar"
              dir="rtl"
              defaultValue={item.title_ar}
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
              defaultValue={item.description_en || ""}
            />
          </div>
          <div className="admin-field">
            <label>Description (AR)</label>
            <textarea
              name="description_ar"
              dir="rtl"
              rows={3}
              defaultValue={item.description_ar || ""}
            />
          </div>
        </div>

        <div className="admin-form-row admin-form-row-3">
          <div className="admin-field">
            <label>Price (DA) — 0 for free</label>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              defaultValue={item.price}
              required
            />
          </div>
          <div className="admin-field">
            <label>Category</label>
            <input name="category" defaultValue={item.category || ""} />
          </div>
          <div className="admin-field">
            <label>Tag</label>
            <select name="tag" defaultValue={item.tag || ""}>
              <option value="">— None —</option>
              <option value="NEW">NEW</option>
              <option value="FREE DOWNLOAD">FREE DOWNLOAD</option>
            </select>
          </div>
        </div>

        <div className="admin-field">
          <label>Replace PDF file (optional)</label>
          <input type="file" name="file" accept="application/pdf" />
        </div>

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
          Delete
        </button>
      </form>
    </div>
  );
}
