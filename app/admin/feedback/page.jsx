import { createClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";

async function addFeedbackPhotos(formData) {
  "use server";
  const supabase = await createClient();
  const files = formData
    .getAll("images")
    .filter((file) => file instanceof File && file.size > 0);

  if (!files.length) {
    throw new Error("Choose at least one photo to upload.");
  }

  const { count } = await supabase
    .from("feedback_photos")
    .select("id", { count: "exact", head: true });
  const startOrder = count || 0;
  const captionEn = formData.get("caption_en")?.toString().trim() || null;
  const captionAr = formData.get("caption_ar")?.toString().trim() || null;

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `feedback/${Date.now()}-${index}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("feedback-photos")
      .upload(path, file, { contentType: file.type || "image/jpeg" });

    if (uploadError) {
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("feedback-photos").getPublicUrl(path);
    const { error: insertError } = await supabase
      .from("feedback_photos")
      .insert({
        image_url: publicUrl,
        caption_en: captionEn,
        caption_ar: captionAr,
        sort_order: startOrder + index,
        is_published: true,
      });

    if (insertError) {
      throw new Error(`Photo record failed: ${insertError.message}`);
    }
  }

  revalidatePath("/");
  revalidatePath("/feedback");
  redirect("/admin/feedback");
}

async function updateFeedbackPhoto(id, formData) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase
    .from("feedback_photos")
    .update({
      caption_en: formData.get("caption_en")?.toString().trim() || null,
      caption_ar: formData.get("caption_ar")?.toString().trim() || null,
      is_published: formData.get("is_published") === "on",
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/feedback");
  revalidatePath("/admin/feedback");
}

async function deleteFeedbackPhoto(id) {
  "use server";
  const supabase = await createClient();
  const { data: photo } = await supabase
    .from("feedback_photos")
    .select("image_url")
    .eq("id", id)
    .single();

  if (photo?.image_url) {
    const marker = "/storage/v1/object/public/feedback-photos/";
    const markerIndex = photo.image_url.indexOf(marker);
    if (markerIndex >= 0) {
      const storagePath = decodeURIComponent(
        photo.image_url.slice(markerIndex + marker.length),
      );
      await supabase.storage.from("feedback-photos").remove([storagePath]);
    }
  }

  const { error } = await supabase
    .from("feedback_photos")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/feedback");
  revalidatePath("/admin/feedback");
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export default async function AdminFeedbackPage() {
  const supabase = await createClient();
  const { data: photos, error } = await supabase
    .from("feedback_photos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="admin-feedback-page">
      <div className="admin-title-row">
        <div>
          <p className="admin-eyebrow">Community</p>
          <h1 className="admin-title" style={{ marginBottom: 0 }}>
            Feedback photos
          </h1>
        </div>
      </div>

      {error ? (
        <div className="admin-feedback-setup">
          <strong>Feedback photos need one-time setup.</strong>
          <p>
            Run the SQL file included in the project to create the photo table
            and storage bucket, then reload this page.
          </p>
        </div>
      ) : null}

      <section className="admin-feedback-upload">
        <div>
          <p className="admin-section-label" style={{ marginTop: 0 }}>
            Add community photos
          </p>
          <p className="admin-feedback-help">
            Upload several photos at once. Captions are optional and can be
            edited individually below.
          </p>
        </div>
        <form action={addFeedbackPhotos} className="admin-form">
          <ImageUploadPicker name="images" label="Photos" />
          <div className="admin-form-row">
            <div className="admin-field">
              <label htmlFor="feedback-caption-en">Caption (EN)</label>
              <input id="feedback-caption-en" name="caption_en" />
            </div>
            <div className="admin-field">
              <label htmlFor="feedback-caption-ar">Caption (AR)</label>
              <input id="feedback-caption-ar" name="caption_ar" dir="rtl" />
            </div>
          </div>
          <button
            type="submit"
            className="admin-btn"
            style={{ justifySelf: "start" }}
          >
            Upload photos
          </button>
        </form>
      </section>

      <section>
        <div className="admin-card-heading">
          <div>
            <p className="admin-section-label" style={{ marginTop: 0 }}>
              Published archive
            </p>
            <p className="admin-feedback-help">
              Published photos appear below New release and on the Feedback
              page.
            </p>
          </div>
          <span className="admin-item-count">{photos?.length || 0} photos</span>
        </div>

        {!photos?.length ? (
          <p className="admin-empty">No feedback photos yet.</p>
        ) : (
          <div className="admin-feedback-grid">
            {photos.map((photo) => (
              <article className="admin-feedback-card" key={photo.id}>
                <div className="admin-feedback-card-image">
                  <img src={photo.image_url} alt="" />
                </div>
                <div className="admin-feedback-card-body">
                  <time dateTime={photo.created_at}>
                    {formatDate(photo.created_at)}
                  </time>
                  <form
                    action={updateFeedbackPhoto.bind(null, photo.id)}
                    className="admin-feedback-edit"
                  >
                    <div className="admin-field">
                      <label htmlFor={`feedback-en-${photo.id}`}>
                        Caption (EN)
                      </label>
                      <input
                        id={`feedback-en-${photo.id}`}
                        name="caption_en"
                        defaultValue={photo.caption_en || ""}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`feedback-ar-${photo.id}`}>
                        Caption (AR)
                      </label>
                      <input
                        id={`feedback-ar-${photo.id}`}
                        name="caption_ar"
                        dir="rtl"
                        defaultValue={photo.caption_ar || ""}
                      />
                    </div>
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        name="is_published"
                        defaultChecked={photo.is_published}
                      />
                      Visible on storefront
                    </label>
                    <div className="admin-feedback-actions">
                      <button type="submit" className="admin-btn secondary">
                        Save
                      </button>
                      <button
                        type="submit"
                        formAction={deleteFeedbackPhoto.bind(null, photo.id)}
                        className="admin-btn danger"
                      >
                        Delete
                      </button>
                    </div>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
