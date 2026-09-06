"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function OrderConfirmedClient({
  orderNumber,
  items,
  subtotal,
  deliveryPrice,
  total,
}) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const headingFont = isAr ? "var(--font-arabic-heading)" : "var(--font-heading)";
  const bodyFont = isAr ? "var(--font-arabic-body)" : "var(--font-body)";
  const uiFont = isAr ? "var(--font-arabic)" : "var(--font-menu)";
  const currency = isAr ? "دج" : "DA";

  const steps = [
    {
      step: "1",
      text: isAr
        ? "نراجع طلبك ونتأكد من توفر المنتجات"
        : "We review your order and confirm availability",
    },
    {
      step: "2",
      text: isAr
        ? "تصلك رسالة تأكيد عبر انستغرام أو مكالمة هاتفية"
        : "You'll get a confirmation via Instagram or a phone call",
    },
    {
      step: "3",
      text: isAr
        ? "يُحزَّم طلبك ويُسلَّم لشركة التوصيل"
        : "Your order is packed and handed to the delivery service",
    },
    {
      step: "4",
      text: isAr
        ? "يصلك خلال 24 ساعة إلى 3 أيام"
        : "Delivered to your door within 24 hours to 3 days",
    },
  ];

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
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
          fontFamily: headingFont,
          fontSize: "1.75rem",
          fontWeight: "700",
          color: "var(--fg)",
          textAlign: "center",
          letterSpacing: "-0.02em",
          marginBottom: "0.75rem",
        }}
      >
        {isAr ? "تم تأكيد طلبك!" : "Order Confirmed!"}
      </h1>

      <p
        style={{
          fontFamily: bodyFont,
          textAlign: "center",
          color: "var(--muted)",
          fontSize: "0.9rem",
          lineHeight: 1.7,
          marginBottom: "0.5rem",
        }}
      >
        {isAr
          ? "شكراً لطلبك. سنتواصل معك قريباً لتأكيد تفاصيل التوصيل."
          : "Thank you for your order. We'll contact you soon to confirm delivery details."}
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
            fontFamily: uiFont,
            fontSize: "0.7rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--muted)",
            marginBottom: "0.4rem",
          }}
        >
          {isAr ? "رقم الطلب" : "Order Number"}
        </p>
        <p
          style={{
            fontFamily: uiFont,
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
            fontFamily: uiFont,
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
          {isAr ? "ملخص الطلب" : "Order Summary"}
        </h2>

        {items.length === 0 ? (
          <p style={{ fontFamily: bodyFont, color: "var(--muted)", fontSize: "0.85rem" }}>
            {isAr
              ? "لم نتمكن من العثور على تفاصيل هذا الطلب الآن، لكن لا تقلق — تم استلامه وسنتواصل معك قريباً."
              : "We couldn't find the details for this order right now, but don't worry — it was received and we'll be in touch shortly."}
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
                  gap: "1rem",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <p
                    className={isAr ? "font-arabic-body" : "font-body"}
                    style={{
                      color: "var(--fg)",
                      fontWeight: "500",
                      marginBottom: "0.2rem",
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                    }}
                  >
                    {isAr ? item.name_ar || item.name_en : item.name_en}
                  </p>
                  <p style={{ fontFamily: uiFont, color: "var(--muted)", fontSize: "0.78rem" }}>
                    {isAr ? "الكمية" : "Qty"}: {item.quantity}
                  </p>
                </div>
                <span
                  style={{
                    fontFamily: uiFont,
                    fontWeight: "600",
                    color: "var(--fg)",
                    flexShrink: 0,
                  }}
                >
                  {(item.price * item.quantity).toLocaleString()} {currency}
                </span>
              </div>
            ))}

            {/* Pricing Rows */}
            <div style={{ paddingTop: "1rem" }}>
              {[
                { label: isAr ? "المجموع الفرعي" : "Subtotal", value: subtotal },
                { label: isAr ? "التوصيل" : "Delivery", value: deliveryPrice },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: uiFont,
                    fontSize: "0.875rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>{row.label}</span>
                  <span style={{ color: "var(--fg)" }}>
                    {row.value.toLocaleString()} {currency}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: uiFont,
                  fontSize: "1rem",
                  fontWeight: "700",
                  color: "var(--fg)",
                  paddingTop: "0.875rem",
                  marginTop: "0.5rem",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <span>{isAr ? "الإجمالي" : "Total"}</span>
                <span style={{ color: "var(--primary)" }}>
                  {total.toLocaleString()} {currency}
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
            fontFamily: uiFont,
            fontSize: "0.8rem",
            fontWeight: "700",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "var(--fg)",
            marginBottom: "1.25rem",
          }}
        >
          {isAr ? "ماذا يحدث بعد ذلك" : "What Happens Next"}
        </h2>
        {steps.map((s) => (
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
                fontFamily: uiFont,
                fontSize: "0.75rem",
                fontWeight: "700",
                flexShrink: 0,
              }}
            >
              {s.step}
            </div>
            <p
              className={isAr ? "font-arabic-body" : "font-body"}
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
            fontFamily: uiFont,
            fontSize: "0.8rem",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontWeight: "700",
          }}
        >
          {isAr ? "متابعة التسوق" : "Continue Shopping"}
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
            fontFamily: uiFont,
            fontSize: "0.8rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            border: "1px solid var(--border)",
          }}
        >
          {isAr ? "العودة إلى الرئيسية" : "Back to Home"}
        </Link>
      </div>
    </main>
  );
}
