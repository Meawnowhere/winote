import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { formatAdminDateTime } from "@/lib/admin-formatters";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [
    { count: totalOrders },
    { count: pendingOrders },
    { count: totalProducts },
    { data: delivered },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total").eq("status", "delivered"),
    supabase
      .from("orders")
      .select(
        "id, order_number, first_name, last_name, total, status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  const revenue = (delivered || []).reduce(
    (sum, order) => sum + (order.total || 0),
    0,
  );
  const stats = [
    { label: "Total orders", value: totalOrders ?? 0 },
    { label: "Pending", value: pendingOrders ?? 0 },
    { label: "Products", value: totalProducts ?? 0 },
    { label: "Revenue", value: `${revenue.toLocaleString()} DA` },
  ];
  return (
    <div>
      <p className="admin-eyebrow">Overview</p>
      <h1 className="admin-title">Dashboard</h1>
      <div className="stat-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <p>{stat.label}</p>
            <p>{stat.value}</p>
          </div>
        ))}
      </div>
      <p className="admin-section-label">Recent orders</p>
      {!recentOrders?.length ? (
        <p className="admin-empty">No orders yet.</p>
      ) : (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Date & time</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="admin-table-link"
                  >
                    {order.order_number}
                  </Link>
                </td>
                <td className="admin-date-cell">
                  {formatAdminDateTime(order.created_at)}
                </td>
                <td>
                  {order.first_name} {order.last_name}
                </td>
                <td>{order.total.toLocaleString()} DA</td>
                <td>
                  <span className={`status-pill status-${order.status}`}>
                    {order.status}
                  </span>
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
