import { createClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { formatAdminDateTime } from "@/lib/admin-formatters";
import ConfirmDeleteForm from "@/components/admin/ConfirmDeleteForm";

function readCustomizationNotes(notes) {
  if (!notes?.includes("WINOTE_CUSTOMIZATION_DETAILS")) {
    return { customerNote: notes, customItems: [] };
  }
  const marker = "WINOTE_CUSTOMIZATION_DETAILS";
  const markerIndex = notes.indexOf(marker);
  const customerNote = notes.slice(0, markerIndex).trim();
  const detailBlock = notes.slice(markerIndex + marker.length).trim();
  try {
    const parsed = JSON.parse(detailBlock || "[]");
    return {
      customerNote,
      customItems: Array.isArray(parsed) ? parsed : parsed ? [parsed] : [],
    };
  } catch {
    return { customerNote, customItems: [] };
  }
}

function money(value) {
  return `${Number(value || 0).toLocaleString()} DA`;
}

async function updateStatus(id, formData) {
  "use server";
  const status = formData.get("status");
  if (
    !["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(
      status,
    )
  )
    throw new Error("Invalid status.");
  const supabase = await createClient();
  await supabase.from("orders").update({ status }).eq("id", id);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

async function deleteOrder(id) {
  "use server";
  const supabase = await createClient();
  const { error: itemsError } = await supabase
    .from("order_items")
    .delete()
    .eq("order_id", id);
  if (itemsError) {
    throw new Error(`Could not delete order items: ${itemsError.message}`);
  }
  const { error, data } = await supabase
    .from("orders")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) {
    throw new Error(`Could not delete order: ${error.message}`);
  }
  if (!data?.length) {
    throw new Error(
      "Order was not deleted — this is almost always a missing Supabase " +
        "Row Level Security DELETE policy on the 'orders' table for the " +
        "logged-in admin user.",
    );
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect("/admin/orders");
}

export default async function OrderDetailPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).single(),
    supabase.from("order_items").select("*").eq("order_id", id),
  ]);
  if (!order) notFound();
  const updateWithId = updateStatus.bind(null, id);
  const deleteWithId = deleteOrder.bind(null, id);
  const { customerNote, customItems } = readCustomizationNotes(order.notes);
  return (
    <div className="admin-order-page">
      <header className="admin-order-header">
        <div>
          <Link href="/admin/orders" className="admin-back-link">
            ← Back to orders
          </Link>
          <p className="admin-eyebrow">Fulfillment</p>
          <h1 className="admin-title">{order.order_number}</h1>
          <p className="admin-order-meta">
            Placed {formatAdminDateTime(order.created_at)} ·{" "}
            {items?.length || 0} line item{items?.length === 1 ? "" : "s"}
          </p>
        </div>
        <span className={`status-pill status-${order.status}`}>
          {order.status}
        </span>
      </header>

      <div className="admin-order-layout">
        <main className="admin-order-main">
          <section className="admin-order-card admin-customer-card">
            <div className="admin-card-heading">
              <div>
                <p className="admin-section-label">Customer information</p>
                <h2>
                  {order.first_name} {order.last_name}
                </h2>
              </div>
              <span className="admin-avatar">
                {`${order.first_name || ""}${order.last_name || ""}`
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            </div>
            <div className="admin-customer-grid">
              <div>
                <span>Phone</span>
                <strong>{order.phone || "—"}</strong>
                {order.instagram && <small>@{order.instagram}</small>}
              </div>
              <div>
                <span>Delivery address</span>
                <strong>{order.address || "—"}</strong>
                <small>
                  {[order.commune, order.wilaya].filter(Boolean).join(", ")}
                </small>
              </div>
              <div>
                <span>Delivery method</span>
                <strong>{order.delivery_type || "—"}</strong>
                <small>{money(order.delivery_price)} delivery</small>
              </div>
            </div>
            {customerNote && (
              <div className="admin-note-inline">
                <span>Customer note</span>
                <p>{customerNote}</p>
              </div>
            )}
          </section>

          <section className="admin-order-card admin-products-card">
            <div className="admin-card-heading">
              <div>
                <p className="admin-section-label">Order contents</p>
                <h2>Products</h2>
              </div>
              <span className="admin-item-count">
                {items?.length || 0} items
              </span>
            </div>
            <div className="admin-product-list">
              {items?.map((item) => (
                <OrderProductRow key={item.id} item={item} />
              ))}
            </div>
          </section>

          {customItems.length > 0 && (
            <section className="admin-order-card admin-customization-card">
              <div className="admin-card-heading">
                <div>
                  <p className="admin-section-label">Made to order</p>
                  <h2>Customization details</h2>
                </div>
                <span className="admin-custom-badge">
                  {customItems.length} custom item
                  {customItems.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="admin-customization-grid">
                {customItems.map((item, index) => (
                  <CustomizationDetails
                    key={`${item.name}-${index}`}
                    item={item}
                  />
                ))}
              </div>
            </section>
          )}
        </main>
        <aside className="admin-order-rail">
          <section className="admin-order-card admin-status-card">
            <div className="admin-card-heading">
              <div>
                <p className="admin-section-label">Order status</p>
                <h2>Fulfillment</h2>
              </div>
              <span className={`admin-status-dot status-dot-${order.status}`} />
            </div>
            <span className={`status-pill status-${order.status}`}>
              {order.status}
            </span>
            <form action={updateWithId}>
              <div className="admin-field">
                <label htmlFor="order-status">Update status</label>
                <select
                  id="order-status"
                  name="status"
                  defaultValue={order.status}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <button type="submit" className="admin-btn admin-btn-full">
                Save status
              </button>
            </form>
            <div style={{ marginTop: "0.75rem" }}>
              <ConfirmDeleteForm
                action={deleteWithId}
                label="Delete order"
                className="admin-btn admin-btn-full danger"
              />
            </div>
          </section>
          <section className="admin-order-card admin-total-card">
            <p className="admin-section-label">Payment summary</p>
            <div className="admin-total-row">
              <span>Items</span>
              <strong>
                {money(
                  (items || []).reduce(
                    (sum, item) =>
                      sum +
                      Number(item.price || 0) * Number(item.quantity || 0),
                    0,
                  ),
                )}
              </strong>
            </div>
            <div className="admin-total-row">
              <span>Delivery</span>
              <strong>{money(order.delivery_price)}</strong>
            </div>
            <div className="admin-total-row admin-grand-total">
              <span>Total</span>
              <strong>{money(order.total)}</strong>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function OrderProductRow({ item }) {
  const image = item.image_url || item.image || item.product_image || "";
  return (
    <article className="admin-product-row">
      <div className="admin-product-thumb">
        {image ? <img src={image} alt="" /> : <span>W</span>}
      </div>
      <div className="admin-product-copy">
        <strong>{item.name_en || item.name || "Product"}</strong>
        <span>Quantity {item.quantity || 0}</span>
      </div>
      <strong className="admin-product-price">
        {money(Number(item.price || 0) * Number(item.quantity || 0))}
      </strong>
    </article>
  );
}

function CustomizationDetails({ item }) {
  const build = item.build || {};
  const isFrame = build.product === "frame";
  const isBookmark = build.product === "bookmark";
  const isNotebook =
    build.product === "notebook" ||
    item.name?.toLowerCase().includes("notebook");
  const image = build.imagePreview || build.coverImage || "";
  const artwork = isNotebook ? build.coverImage : build.image;
  return (
    <article className="admin-custom-item">
      <div className="admin-custom-visuals">
        <div className="admin-custom-image">
          {artwork ? (
            <img src={artwork} alt={`${item.name} uploaded artwork`} />
          ) : (
            <span>No uploaded image</span>
          )}
          {artwork && <small>Uploaded artwork</small>}
        </div>
        {isNotebook && (
          <div
            className="admin-notebook-preview"
            style={{ "--notebook-color": build.colorHex || "#33415c" }}
          >
            {build.coverImage && <img src={build.coverImage} alt="" />}
            <span>{build.title || "Custom notebook"}</span>
            <i />
          </div>
        )}
      </div>
      <div className="admin-custom-copy">
        <strong>{item.name || item.name_en || "Customized product"}</strong>
        <div className="admin-custom-specs">
          {isFrame && (
            <p>
              <span>Size</span>
              <b>{String(build.size || "").toUpperCase() || "—"}</b>
            </p>
          )}
          {isFrame && (
            <p>
              <span>Frame</span>
              <b className="admin-value-with-swatch">
                <i style={{ background: build.frameColorHex || "#ddd" }} />
                {build.frameColor || "—"}
              </b>
            </p>
          )}
          {isBookmark && (
            <p>
              <span>Thread</span>
              <b className="admin-value-with-swatch">
                {build.threadMode === "with" && (
                  <i style={{ background: build.threadColorHex || "#ddd" }} />
                )}
                {build.threadMode === "with"
                  ? build.threadColor
                  : "Without thread"}
              </b>
            </p>
          )}
          {isNotebook && (
            <p>
              <span>Notebook</span>
              <b>
                {String(build.size || "").toUpperCase() || "—"} ·{" "}
                {build.pages || build.pageCount || "—"}
              </b>
            </p>
          )}
          {build.colorHex && (
            <p>
              <span>Cover color</span>
              <b className="admin-value-with-swatch">
                <i style={{ background: build.colorHex }} />
                {build.colorHex}
              </b>
            </p>
          )}
          {build.title && (
            <p>
              <span>Title</span>
              <b>{build.title}</b>
            </p>
          )}
          {build.subtitle && (
            <p>
              <span>Subtitle</span>
              <b>{build.subtitle}</b>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
