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

  // Errors here used to `throw`, which Next.js renders as a generic crash
  // screen with no way back to the form — every failed attempt (a missing
  // field, a storage hiccup) meant losing the whole draft. Instead we
  // redirect back to this same page with the message in the URL, so the
  // admin sees exactly what went wrong and can just fix it and resubmit.
  const fail = (message) => {
    redirect(`/admin/digital-downloads/new?error=${encodeURIComponent(message)}`);
  };

  if (!title_en || !title_ar || !Number.isFinite(price) || price < 0) {
    fail("Please fill in all required fields with valid values.");
    return;
  }
  if (!(file instanceof File) || file.size === 0) {
    fail("Please attach a PDF file.");
    return;
  }
  if (file.size > 50 * 1024 * 1024) {
    fail("That PDF is over 50MB — please compress it before uploading.");
    return;
  }

  const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error: uploadError } = await supabase.storage
    .from("digital-files")
    .upload(path, file);
  if (uploadError) {
    fail(`Couldn't upload the PDF: ${uploadError.message}`);
    return;
  }
  const {
    data: { publicUrl: fileUrl },
  } = supabase.storage.from("digital-files").getPublicUrl(path);

  let image_url = null;
  if (coverImage instanceof File && coverImage.size > 0) {
    if (coverImage.size > 8 * 1024 * 1024) {
      fail("Cover image is over 8MB — please choose a smaller one.");
      return;
    }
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
  if (error) {
    fail(`Couldn't save the product: ${error.message}`);
    return;
  }

  redirect("/admin/digital-downloads");
}

export default async function NewDigitalDownloadPage({ searchParams }) {
  const params = await searchParams;
  const error = params?.error;

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">New digital download</h1>

      {error && (
        <p
          role="alert"
          style={{
            color: "#8f2c22",
            background: "#fbeae8",
            border: "1px solid #f0b8b1",
            borderRadius: "0.5rem",
            padding: "0.75rem 1rem",
            marginBottom: "1.25rem",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </p>
      )}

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
