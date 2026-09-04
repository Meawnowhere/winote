import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function createDigitalProduct(formData) {
  "use server";
  const supabase = await createClient();

  const title_en = formData.get("title_en")?.toString().trim();
  const title_ar = formData.get("title_ar")?.toString().trim();
  const price = Number(formData.get("price") || 0);
  const category = formData.get("category")?.toString().trim() || null;
  const tag = formData.get("tag")?.toString().trim() || null;
  const file = formData.get("file");
  const coverImage = formData.get("cover_image");

  if (!title_en || !title_ar || !Number.isFinite(price) || price < 0) {
    throw new Error("Please fill in all required fields with valid values.");
  }
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please attach a PDF file.");
  }

  const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error: uploadError } = await supabase.storage
    .from("digital-files")
    .upload(path, file);
  if (uploadError) throw new Error(uploadError.message);
  const {
    data: { publicUrl: fileUrl },
  } = supabase.storage.from("digital-files").getPublicUrl(path);

  let image_url = null;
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
      image_url = publicUrl;
    }
  }

  const { error } = await supabase.from("digital_products").insert({
    title_en,
    title_ar,
    description_en: formData.get("description_en")?.toString() || null,
    description_ar: formData.get("description_ar")?.toString() || null,
    price,
    file_url: fileUrl,
    image_url,
    category,
    tag,
  });
  if (error) throw new Error(error.message);

  redirect("/admin/digital-downloads");
}

export default function NewDigitalDownloadPage() {
  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">New digital download</h1>

      <form action={createDigitalProduct} className="admin-form">
        <div className="admin-field">
          <label>Cover image (shown on the storefront)</label>
          <input type="file" name="cover_image" accept="image/*" />
        </div>

        <div className="admin-form-row">
          <div className="admin-field">
            <label>Title (EN)</label>
            <input name="title_en" required />
          </div>
          <div className="admin-field">
            <label>Title (AR)</label>
            <input name="title_ar" dir="rtl" required />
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

        <div className="admin-form-row admin-form-row-3">
          <div className="admin-field">
            <label>Price (DA) — 0 for free</label>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              defaultValue="0"
              required
            />
          </div>
          <div className="admin-field">
            <label>Category (e.g. Productivity)</label>
            <input name="category" />
          </div>
          <div className="admin-field">
            <label>Tag</label>
            <select name="tag" defaultValue="">
              <option value="">— None —</option>
              <option value="NEW">NEW</option>
              <option value="FREE DOWNLOAD">FREE DOWNLOAD</option>
            </select>
          </div>
        </div>

        <div className="admin-field">
          <label>PDF file</label>
          <input type="file" name="file" accept="application/pdf" required />
        </div>

        <button
          type="submit"
          className="admin-btn"
          style={{ justifySelf: "start" }}
        >
          Create
        </button>
      </form>
    </div>
  );
}
