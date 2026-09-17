import { createClient } from "@/lib/supabase-server";
import { redirect, notFound } from "next/navigation";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";
import ColorSwatchPicker from "@/components/admin/ColorSwatchPicker";
import SubmitButton from "@/components/admin/SubmitButton";

async function updateBundle(id, formData) {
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
      swatches,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  // Simplest correct way to sync the product list: drop and re-insert.
  await supabase.from("bundle_items").delete().eq("bundle_id", id);
  const rows = productIds.map((product_id) => ({ bundle_id: id, product_id }));
  if (rows.length > 0) {
    const { error: itemsError } = await supabase
      .from("bundle_items")
      .insert(rows);
    if (itemsError) throw new Error(itemsError.message);
  }

  const images = formData
    .getAll("images")
    .filter((f) => f instanceof File && f.size > 0);
  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const ext = file.name.split(".").pop();
    const path = `${id}/${Date.now()}-${i}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("bundle-images")
      .upload(path, file);
    if (uploadError) {
      console.error(
        "updateBundle: bundle-images storage upload failed — has the 'bundle-images' bucket been created? (see SUPABASE_MIGRATION.sql)",
        uploadError.message,
      );
      continue;
    }
    const {
      data: { publicUrl },
    } = supabase.storage.from("bundle-images").getPublicUrl(path);
    const { error: insertError } = await supabase
      .from("bundle_images")
      .insert({ bundle_id: id, url: publicUrl });
    if (insertError) {
      console.error(
        "updateBundle: bundle_images insert failed — has the SQL migration in SUPABASE_MIGRATION.sql been run?",
        insertError.message,
      );
    }
  }

  redirect("/admin/bundles");
}

async function deleteBundle(id) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.from("bundles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/bundles");
}

async function deleteBundleImage(bundleId, imageId) {
  "use server";
  const supabase = await createClient();
  await supabase.from("bundle_images").delete().eq("id", imageId);
  redirect(`/admin/bundles/${bundleId}`);
}

async function applyBundleImageOrder(supabase, bundleId, orderedIds) {
  await Promise.all(
    orderedIds.map((imageId, index) =>
      supabase
        .from("bundle_images")
        .update({ sort_order: index })
        .eq("id", imageId),
    ),
  );
}

async function setCoverBundleImage(bundleId, imageId) {
  "use server";
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("bundle_images")
    .select("id")
    .eq("bundle_id", bundleId)
    .order("sort_order");

  const ids = (images || []).map((i) => i.id);
  const reordered = [imageId, ...ids.filter((i) => i !== imageId)];
  await applyBundleImageOrder(supabase, bundleId, reordered);
  redirect(`/admin/bundles/${bundleId}`);
}

async function moveBundleImage(bundleId, imageId, direction) {
  "use server";
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("bundle_images")
    .select("id")
    .eq("bundle_id", bundleId)
    .order("sort_order");

  const ids = (images || []).map((i) => i.id);
  const index = ids.indexOf(imageId);
  const swapWith = direction === "left" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= ids.length) {
    redirect(`/admin/bundles/${bundleId}`);
  }
  [ids[index], ids[swapWith]] = [ids[swapWith], ids[index]];
  await applyBundleImageOrder(supabase, bundleId, ids);
  redirect(`/admin/bundles/${bundleId}`);
}

export default async function EditBundlePage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: bundle }, { data: products }, { data: bundleItems }, { data: bundleImages }] =
    await Promise.all([
      supabase.from("bundles").select("*").eq("id", id).single(),
      supabase.from("products").select("id, name_en, price").order("name_en"),
      supabase.from("bundle_items").select("product_id").eq("bundle_id", id),
      supabase
        .from("bundle_images")
        .select("id, url")
        .eq("bundle_id", id)
        .order("sort_order"),
    ]);

  if (!bundle) notFound();

  const selectedIds = new Set((bundleItems || []).map((i) => i.product_id));
  const updateWithId = updateBundle.bind(null, id);
  const deleteWithId = deleteBundle.bind(null, id);

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Edit bundle</h1>

      {bundleImages?.length > 0 && (
        <>
          <p className="admin-section-label" style={{ marginTop: 0 }}>
            Current bundle images — the first one is the cover
          </p>
          <div className="admin-image-strip">
            {bundleImages.map((img, i) => (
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
                    <form action={setCoverBundleImage.bind(null, id, img.id)}>
                      <button type="submit" title="Make cover" aria-label="Make cover">
                        ★
                      </button>
                    </form>
                  )}
                  {i > 0 && (
                    <form action={moveBundleImage.bind(null, id, img.id, "left")}>
                      <button type="submit" title="Move earlier" aria-label="Move earlier">
                        ‹
                      </button>
                    </form>
                  )}
                  {i < bundleImages.length - 1 && (
                    <form action={moveBundleImage.bind(null, id, img.id, "right")}>
                      <button type="submit" title="Move later" aria-label="Move later">
                        ›
                      </button>
                    </form>
                  )}
                  <form action={deleteBundleImage.bind(null, id, img.id)}>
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
        <ImageUploadPicker name="images" label="Add more bundle images" />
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
            <label>Image URL (optional fallback)</label>
            <input name="image_url" defaultValue={bundle.image_url || ""} />
          </div>
        </div>

        <ColorSwatchPicker name="swatches" initialColors={bundle.swatches || []} />

        <div className="admin-field">
          <label>Take this too</label>
          <p className="admin-empty" style={{ margin: "0 0 0.75rem", padding: 0, textAlign: "left" }}>
            Pick the products included in this bundle — they're also what
            shows in the "Take this too" section on the bundle's page.
          </p>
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

        <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
      </form>

      <form action={deleteWithId} style={{ marginTop: "1.5rem" }}>
        <SubmitButton danger pendingLabel="Deleting…">
          Delete bundle
        </SubmitButton>
      </form>
    </div>
  );
}
