import { createClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import Link from "next/link";

async function createCategory(formData) {
  "use server";
  const supabase = await createClient();
  const name_en = formData.get("name_en")?.toString().trim();
  const name_ar = formData.get("name_ar")?.toString().trim();
  if (!name_en || !name_ar) throw new Error("Please fill in both names.");
  const slug = name_en.toLowerCase().trim().replace(/\s+/g, "-");
  await supabase.from("categories").insert({ name_en, name_ar, slug });
  revalidatePath("/admin/categories");
}

export default async function CategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, products(count)")
    .order("name_en");

  return (
    <div>
      <p className="admin-eyebrow">Catalog</p>
      <h1 className="admin-title">Categories</h1>
      {!categories?.length ? (
        <p className="admin-empty">No categories yet — add one below.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table" style={{ marginBottom: "2rem" }}>
          <thead>
            <tr>
              <th>Name (EN)</th>
              <th>Name (AR)</th>
              <th>Slug</th>
              <th>Items</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.name_en}</td>
                <td dir="rtl">{c.name_ar}</td>
                <td style={{ color: "var(--muted)" }}>{c.slug}</td>
                <td>{c.products?.[0]?.count ?? 0}</td>
                <td>
                  <Link
                    href={`/admin/categories/${c.id}`}
                    className="admin-table-link"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
      <p className="admin-section-label">New category</p>
      <form
        action={createCategory}
        className="admin-form-row"
        style={{ maxWidth: 420 }}
      >
        <div className="admin-field">
          <label>Name (EN)</label>
          <input name="name_en" required />
        </div>
        <div className="admin-field">
          <label>Name (AR)</label>
          <input name="name_ar" dir="rtl" required />
        </div>
        <button
          type="submit"
          className="admin-btn"
          style={{ gridColumn: "1 / -1", justifySelf: "start" }}
        >
          Add category
        </button>
      </form>
    </div>
  );
}
