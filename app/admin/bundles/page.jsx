import { createClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function BundlesListPage() {
  const supabase = await createClient();
  const { data: bundles } = await supabase
    .from("bundles")
    .select("id, name_en, price, is_active, bundle_items(count)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p className="admin-eyebrow">Catalog</p>
          <h1 className="admin-title" style={{ marginBottom: 0 }}>
            Bundles
          </h1>
        </div>
        <Link href="/admin/bundles/new" className="admin-btn">
          New bundle
        </Link>
      </div>

      {!bundles?.length ? (
        <p className="admin-empty">
          No bundles yet — create one to start pairing products together.
        </p>
      ) : (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Products</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bundles.map((b) => (
              <tr key={b.id}>
                <td>{b.name_en}</td>
                <td>{Number(b.price).toLocaleString()} DA</td>
                <td>{b.bundle_items?.[0]?.count ?? 0}</td>
                <td
                  style={{
                    color: b.is_active ? "var(--swatch-green)" : "var(--muted)",
                  }}
                >
                  {b.is_active ? "Active" : "Hidden"}
                </td>
                <td>
                  <Link
                    href={`/admin/bundles/${b.id}`}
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
    </div>
  );
}
