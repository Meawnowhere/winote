// order: {
//   orderNumber, firstName, lastName, phone, instagram, address, commune,
//   wilaya, deliveryType, deliveryPrice, subtotal, total,
//   items: [{ name, quantity, price }]
// }
export async function sendNewOrderEmail(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFICATION_EMAIL;

  if (!apiKey) {
    console.error(
      "sendNewOrderEmail: RESEND_API_KEY is not set — skipping order notification email.",
    );
    return;
  }
  if (!to) {
    console.error(
      "sendNewOrderEmail: ORDER_NOTIFICATION_EMAIL is not set — skipping order notification email.",
    );
    return;
  }

  const itemsList = (order.items || [])
    .map(
      (item) =>
        `• ${item.quantity} × ${item.name} — ${Number(item.price).toLocaleString()} DA`,
    )
    .join("\n");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

  const text = [
    `New order: ${order.orderNumber}`,
    "",
    `Customer: ${order.firstName} ${order.lastName}`,
    `Phone: ${order.phone}`,
    order.instagram ? `Instagram: ${order.instagram}` : null,
    `Delivery to: ${order.address}, ${order.commune}, ${order.wilaya}`,
    `Delivery type: ${order.deliveryType}`,
    "",
    "Items:",
    itemsList,
    "",
    `Subtotal: ${Number(order.subtotal || 0).toLocaleString()} DA`,
    `Delivery: ${Number(order.deliveryPrice || 0).toLocaleString()} DA`,
    `Total: ${Number(order.total || 0).toLocaleString()} DA`,
    siteUrl ? `\nView in admin: ${siteUrl}/admin/orders` : "",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "Winote Orders <orders@winote.com>";

  // Uses Resend's plain REST API via fetch (same approach as lib/resend.js)
  // instead of the `resend` npm package, so no extra dependency is needed.
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to,
      subject: `New order ${order.orderNumber} — ${Number(order.total || 0).toLocaleString()} DA`,
      text,
    }),
  });

  // Resend's REST API returns a non-2xx status on failure (bad domain,
  // unverified sender, invalid recipient, etc). Checking res.ok is essential —
  // without it, a failed send would look identical to a successful one and
  // nothing would ever get logged, which is almost certainly why "not
  // receiving order emails" showed no errors before.
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend rejected the order notification email: ${errText}`);
  }

  const data = await res.json();
  console.log("sendNewOrderEmail: sent", data?.id, "to", to);
}
