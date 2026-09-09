import { createClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import ImageUploadPicker from "@/components/admin/ImageUploadPicker";

// Add an entry here to manage another landing-page image slot later —
// nothing else needs to change, the page below reads from this list.
// hero / hero_2 / hero_3 crossfade on the homepage in that order; leave
// hero_2 / hero_3 empty to show just the one photo. There's no fallback
// file for any of these — an empty slot just means it's skipped, instead
// of silently pulling in an old photo from /public/images.
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><rect width='320' height='180' fill='%23e7e9f0'/><text x='160' y='94' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%238a8d99'>No image set</text></svg>",
  );

const SLOTS = [
  {
    key: "hero",
    label: "Homepage hero photo 1",
    hint: "The photo shown first in the homepage hero.",
  },
  {
    key: "hero_2",
    label: "Homepage hero photo 2",
    hint: "Fades in after photo 1. Leave empty to skip.",
  },
  {
    key: "hero_3",
    label: "Homepage hero photo 3",
    hint: "Fades in after photo 2. Leave empty to skip.",
  },
];

async function updateSiteImage(key, formData) {
  "use server";
  const supabase = await createClient();

  const image = formData.getAll("image").find((f) => f instanceof File && f.size > 0);
  if (!image) return;

  const ext = image.name.split(".").pop();
  const path = `site/${key}-${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, image);
  if (uploadError) throw new Error(uploadError.message);

  const {
    data: { publicUrl },
  } = supabase.storage.from("product-images").getPublicUrl(path);

  await supabase
    .from("site_images")
    .upsert({ key, url: publicUrl, updated_at: new Date().toISOString() });

  revalidatePath("/admin/site-images");
  revalidatePath("/");
}

export default async function SiteImagesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_images").select("key, url");
  const currentByKey = Object.fromEntries((data || []).map((r) => [r.key, r.url]));

  return (
    <div>
      <p className="admin-eyebrow">Storefront</p>
      <h1 className="admin-title">Landing page images</h1>
      <p className="admin-empty" style={{ marginBottom: "1.5rem" }}>
        Replace these photos here instead of swapping files in the project's
        public folder — changes here show up on the site right away.
      </p>

      <div style={{ display: "grid", gap: "2rem", maxWidth: 480 }}>
        {SLOTS.map((slot) => {
          const currentUrl = currentByKey[slot.key] || PLACEHOLDER;
          const updateWithKey = updateSiteImage.bind(null, slot.key);
          return (
            <div
              key={slot.key}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "0.75rem",
                padding: "1.25rem",
              }}
            >
              <p style={{ fontWeight: 600, marginBottom: "0.2rem" }}>
                {slot.label}
              </p>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: "0.85rem",
                  marginBottom: "0.9rem",
                }}
              >
                {slot.hint}
              </p>
              <img
                src={currentUrl}
                alt=""
                style={{
                  width: "100%",
                  maxWidth: "16rem",
                  aspectRatio: "16 / 9",
                  objectFit: "cover",
                  borderRadius: "0.5rem",
                  marginBottom: "0.9rem",
                  display: "block",
                }}
              />
              <form action={updateWithKey}>
                <ImageUploadPicker name="image" label="Replace photo" />
                <button
                  type="submit"
                  className="admin-btn"
                  style={{ marginTop: "0.9rem" }}
                >
                  Save
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
