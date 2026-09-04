import Link from "next/link";
import { createClient } from "@/lib/supabase-server";

export default async function OrderConfirmedPage({ searchParams }) {
  const { order: orderNumber } = await searchParams;

  let order = null;
  let items = [];

  if (orderNumber) {
    const supabase = await createClient();
    const { data: orderRow } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .single();

    if (orderRow) {
      order = orderRow;
      const { data: itemRows } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", orderRow.id);
      items = itemRows || [];
    }
  }

  const subtotal =
    order?.subtotal ?? items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryPrice = order?.delivery_price ?? 0;
  const total = order?.total ?? subtotal + deliveryPrice;

  return (
    <main
      style={{
        maxWidth: "680px",
        margin: "0 auto",
        padding: "4rem 2rem",
      }}
    >
      {/* Success Icon */}
      <div
        style={{
          width: "72px",
          height: "72px",
          borderRadius: "50%",
          background: "var(--primary-lt)",
          border: "2px solid var(--primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 2rem",
          fontSize: "1.75rem",
        }}
      >
        ✓
      </div>

      {/* Title */}
      <h1
        style={{
          fontSize: "1.75rem",
          fontWeight: "700",
          color: "var(--fg)",
          textAlign: "center",
          letterSpacing: "-0.02em",
          marginBottom: "0.75rem",
        }}
      >
        Order Confirmed!
      </h1>

      <p
        style={{
          textAlign: "center",
          color: "var(--muted)",
          fontSize: "0.9rem",
          lineHeight: 1.7,
          marginBottom: "0.5rem",
        }}
      >
        Thank you for your order. We&apos;ll contact you soon to confirm
        delivery details.
      </p>

      {/* Order Number */}
      <div
        style={{
          background: "var(--primary-lt)",
          border: "1px solid var(--border)",
          padding: "1rem",
          textAlign: "center",
          marginBottom: "2.5rem",
          marginTop: "1.5rem",
        }}
      >
        <p
          style={{
            fontSize: "0.7rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--muted)",
            marginBottom: "0.4rem",
          }}
        >
          Order Number
        </p>
        <p
          style={{
            fontSize: "1.25rem",
            fontWeight: "700",
            color: "var(--primary)",
            letterSpacing: "0.05em",
          }}
        >
          {orderNumber || "—"}
        </p>
      </div>

      {/* Order Summary Box */}
      <div
        style={{
          border: "1px solid var(--border)",
          padding: "2rem",
          marginBottom: "2rem",
        }}
      >
        <h2
          style={{
            fontSize: "0.8rem",
            fontWeight: "700",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "var(--fg)",
            marginBottom: "1.5rem",
            paddingBottom: "1rem",
            borderBottom: "1px solid var(--border)",
          }}
        >
          Order Summary
        </h2>

        {items.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
            We couldn&apos;t find the details for this order right now, but
            don&apos;t worry — it was received and we&apos;ll be in touch
            shortly.
          </p>
        ) : (
          <>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.75rem 0",
                  borderBottom: "1px solid var(--border)",
                  fontSize: "0.875rem",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "var(--fg)",
                      fontWeight: "500",
                      marginBottom: "0.2rem",
                    }}
                  >
                    {item.name_en}
                  </p>
                  <p style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                    Qty: {item.quantity}
                  </p>
                </div>
                <span style={{ fontWeight: "600", color: "var(--fg)" }}>
                  {(item.price * item.quantity).toLocaleString()} DA
                </span>
              </div>
            ))}

            {/* Pricing Rows */}
            <div style={{ paddingTop: "1rem" }}>
              {[
                { label: "Subtotal", value: subtotal },
                { label: "Delivery", value: deliveryPrice },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.875rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>{row.label}</span>
                  <span style={{ color: "var(--fg)" }}>
                    {row.value.toLocaleString()} DA
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "1rem",
                  fontWeight: "700",
                  color: "var(--fg)",
                  paddingTop: "0.875rem",
                  marginTop: "0.5rem",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <span>Total</span>
                <span style={{ color: "var(--primary)" }}>
                  {total.toLocaleString()} DA
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* What Happens Next */}
      <div
        style={{
          border: "1px solid var(--border)",
          padding: "2rem",
          marginBottom: "2.5rem",
          background: "var(--primary-lt)",
        }}
      >
        <h2
          style={{
            fontSize: "0.8rem",
            fontWeight: "700",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "var(--fg)",
            marginBottom: "1.25rem",
          }}
        >
          What Happens Next
        </h2>
        {[
          { step: "1", text: "We review your order and confirm availability" },
          { step: "2", text: "You receive a confirmation via email or phone" },
          {
            step: "3",
            text: "Your order is packed and handed to the delivery service",
          },
          { step: "4", text: "Delivered to your door in 2–5 business days" },
        ].map((s) => (
          <div
            key={s.step}
            style={{
              display: "flex",
              gap: "1rem",
              alignItems: "flex-start",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "var(--primary)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                fontWeight: "700",
                flexShrink: 0,
              }}
            >
              {s.step}
            </div>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--muted)",
                lineHeight: 1.6,
                paddingTop: "0.25rem",
              }}
            >
              {s.text}
            </p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div
        style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}
      >
        <Link
          href="/shop"
          style={{
            display: "block",
            padding: "1rem",
            background: "var(--fg)",
            color: "#fff",
            textDecoration: "none",
            textAlign: "center",
            fontSize: "0.8rem",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontWeight: "700",
          }}
        >
          Continue Shopping
        </Link>
        <Link
          href="/"
          style={{
            display: "block",
            padding: "0.875rem",
            background: "transparent",
            color: "var(--fg)",
            textDecoration: "none",
            textAlign: "center",
            fontSize: "0.8rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            border: "1px solid var(--border)",
          }}
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
