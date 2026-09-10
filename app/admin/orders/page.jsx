import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { formatAdminDateTime } from "@/lib/admin-formatters";
import ConfirmDeleteForm from "@/components/admin/ConfirmDeleteForm";

async function deleteOrder(formData) {
  "use server";
  const id = formData.get("id");
  if (!id) return;
  const supabase = await createClient();
  const { error: itemsError } = await supabase
    .from("order_items")
    .delete()
    .eq("order_id", id);
  if (itemsError) throw new Error(itemsError.message);
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, order_number, first_name, last_name, wilaya, total, status, notes, created_at",
    )
    .order("created_at", { ascending: false });
  return (
    <div>
      <p className="admin-eyebrow">Fulfillment</p>
      <h1 className="admin-title">Orders</h1>
      {!orders?.length ? (
        <p className="admin-empty">No orders yet.</p>
      ) : (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Date & time</th>
              <th>Customer</th>
              <th>Wilaya</th>
              <th>Type</th>
              <th>Total</th>
              <th>Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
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
                <td>{order.wilaya}</td>
                <td>
                  {order.notes?.includes("WINOTE_CUSTOMIZATION_DETAILS") ? (
                    <span className="admin-custom-badge">Customized</span>
                  ) : (
                    <span className="admin-muted-line">Standard</span>
                  )}
                </td>
                <td>{order.total.toLocaleString()} DA</td>
                <td>
                  <span className={`status-pill status-${order.status}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <ConfirmDeleteForm action={deleteOrder} id={order.id} />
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
