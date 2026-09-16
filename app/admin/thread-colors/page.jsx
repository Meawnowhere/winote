import { createClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import HexColorInput from "@/components/admin/HexColorInput";

async function createThreadColor(formData) {
  "use server";
  const supabase = await createClient();
  const label_en = formData.get("label_en")?.toString().trim();
  const label_ar = formData.get("label_ar")?.toString().trim();
  let hex = formData.get("hex")?.toString().trim();
  if (!label_en || !label_ar || !hex) {
    throw new Error("Please fill in the name in both languages and pick a color.");
  }
  if (!hex.startsWith("#")) hex = `#${hex}`;
  await supabase.from("thread_colors").insert({ label_en, label_ar, hex });
  revalidatePath("/admin/thread-colors");
  revalidatePath("/customize/bookmark");
}

async function deleteThreadColor(formData) {
  "use server";
  const supabase = await createClient();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await supabase.from("thread_colors").delete().eq("id", id);
  revalidatePath("/admin/thread-colors");
  revalidatePath("/customize/bookmark");
}

export default async function ThreadColorsPage() {
  const supabase = await createClient();
  const { data: colors } = await supabase
    .from("thread_colors")
    .select("id, label_en, label_ar, hex")
    .order("created_at", { ascending: true });

  return (
    <div>
      <p className="admin-eyebrow">Customize studio</p>
      <h1 className="admin-title">Thread colors</h1>
      <p className="admin-empty" style={{ marginBottom: "1.5rem" }}>
        These are the colors customers can pick from when they add a thread
        to a custom bookmark.
      </p>

      {!colors?.length ? (
        <p className="admin-empty">No thread colors yet — add one below.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table" style={{ marginBottom: "2rem" }}>
            <thead>
              <tr>
                <th></th>
                <th>Name (EN)</th>
                <th>Name (AR)</th>
                <th>Hex</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {colors.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span
                      aria-hidden="true"
                      style={{
                        display: "inline-block",
                        width: "1.4rem",
                        height: "1.4rem",
                        borderRadius: "50%",
                        background: c.hex,
                        border: "1px solid rgba(0,0,0,0.15)",
                      }}
                    />
                  </td>
                  <td>{c.label_en}</td>
                  <td dir="rtl">{c.label_ar}</td>
                  <td style={{ color: "var(--muted)" }}>{c.hex}</td>
                  <td>
                    <form action={deleteThreadColor}>
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" className="admin-table-link">
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-section-label">New thread color</p>
      <form
        action={createThreadColor}
        className="admin-form-row"
        style={{ maxWidth: 480 }}
      >
        <div className="admin-field">
          <label>Name (EN)</label>
          <input name="label_en" placeholder="e.g. Terracotta" required />
        </div>
        <div className="admin-field">
          <label>Name (AR)</label>
          <input name="label_ar" dir="rtl" placeholder="مثال: طوبي" required />
        </div>
        <div className="admin-field">
          <label>Color</label>
          <HexColorInput
            name="hex"
            defaultValue="#bd684b"
            label="thread color"
          />
        </div>
        <button
          type="submit"
          className="admin-btn"
          style={{ gridColumn: "1 / -1", justifySelf: "start" }}
        >
          Add color
        </button>
      </form>
    </div>
  );
}
