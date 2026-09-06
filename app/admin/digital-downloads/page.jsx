import Link from "next/link";
import { createClient } from "@/lib/supabase-server";

export default async function DigitalDownloadsAdminPage() {
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("digital_products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="admin-title-row">
        <div>
          <p className="admin-eyebrow">Catalog</p>
          <h1 className="admin-title" style={{ marginBottom: 0 }}>
            Digital downloads
          </h1>
        </div>
        <Link href="/admin/digital-downloads/new" className="admin-btn">
          + New download
        </Link>
      </div>

      {!items?.length ? (
        <p className="admin-empty">
          No digital downloads yet — add a PDF to get started.
        </p>
      ) : (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Price</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link
                    href={`/admin/digital-downloads/${item.id}`}
                    className="admin-table-link"
                  >
                    {item.title_en}
                  </Link>
                </td>
                <td>
                  {item.price === 0
                    ? "Free"
                    : `${item.price.toLocaleString()} DA`}
                </td>
                <td>
                  <a
                    href={item.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-table-link"
                  >
                    View file
                  </a>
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
