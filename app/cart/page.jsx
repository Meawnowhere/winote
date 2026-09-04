"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import GiftIcon from "@/components/GiftIcon";

const copy = {
  en: {
    eyebrow: "Your selections",
    title: "Shopping cart",
    item: "item",
    items: "items",
    product: "Product",
    quantity: "Quantity",
    price: "Price",
    total: "Total",
    remove: "Remove",
    bundle: "Bundle",
    digital: "Digital download",
    productType: "Product",
    subtotal: "Subtotal",
    giftNote: "Add gift notes",
    giftNoteHint: "A small note for someone special",
    giftNotePlaceholder: "Write your gift note (optional)",
    giftNoteFee: "+50 DA",
    shipping: "Shipping",
    atCheckout: "Calculated at checkout",
    orderSummary: "Order summary",
    checkout: "Proceed to checkout",
    continue: "Continue shopping",
    empty: "Your cart is empty",
    emptyHint: "Looks like you haven’t added anything yet.",
    start: "Start shopping",
    secure: "Secure checkout · Delivery to all 69 wilayas · Easy returns",
  },
  ar: {
    eyebrow: "اختياراتك",
    title: "سلة التسوق",
    item: "منتج",
    items: "منتجات",
    product: "المنتج",
    quantity: "الكمية",
    price: "السعر",
    total: "المجموع",
    remove: "حذف",
    bundle: "حزمة",
    digital: "تحميل رقمي",
    productType: "منتج",
    subtotal: "المجموع الفرعي",
    giftNote: "إضافة ملاحظات هدية",
    giftNoteHint: "ملاحظة صغيرة لشخص مميز",
    giftNotePlaceholder: "اكتب ملاحظة الهدية (اختياري)",
    giftNoteFee: "+50 دج",
    shipping: "التوصيل",
    atCheckout: "يُحسب عند تأكيد الطلب",
    orderSummary: "ملخص الطلب",
    checkout: "المتابعة إلى تأكيد الطلب",
    continue: "متابعة التسوق",
    empty: "سلتك فارغة",
    emptyHint: "لم تضف أي شيء بعد.",
    start: "ابدأ التسوق",
    secure: "دفع آمن · التوصيل إلى 69 ولاية · إرجاع سهل",
  },
};

export default function CartPage() {
  const { lang } = useLanguage();
  const text = copy[lang];
  const isAr = lang === "ar";
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    giftNotes,
    setGiftNotes,
    giftNoteText,
    setGiftNoteText,
    giftNoteFee,
    hydrated,
  } = useCart();

  if (!hydrated) return null;

  if (items.length === 0) {
    return (
      <main className="checkout-page cart-page" dir={isAr ? "rtl" : "ltr"}>
        <div className="cart-empty">
          <span className="cart-empty-mark" aria-hidden="true" />
          <p className="checkout-heading-eyebrow">{text.eyebrow}</p>
          <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
            {text.empty}
          </h1>
          <p>{text.emptyHint}</p>
          <Link href="/shop" className="checkout-submit cart-empty-link">
            {text.start}
          </Link>
        </div>
      </main>
    );
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="checkout-page cart-page" dir={isAr ? "rtl" : "ltr"}>
      <div className="checkout-shell">
        <header className="checkout-heading cart-heading">
          <p>{text.eyebrow}</p>
          <div className="cart-heading-row">
            <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
              {text.title}
            </h1>
            <span>
              {itemCount} {itemCount === 1 ? text.item : text.items}
            </span>
          </div>
        </header>

        <div className="checkout-layout cart-layout">
          <section className="cart-items-panel" aria-label={text.product}>
            <div className="cart-column-headings">
              <span>{text.product}</span>
              <span>{text.quantity}</span>
              <span>{text.price}</span>
              <span>{text.total}</span>
            </div>

            {items.map((item) => (
              <article className="cart-item" key={`${item.type}-${item.id}`}>
                <div className="cart-item-product">
                  <div className="cart-item-image">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" />
                    ) : (
                      <span aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="cart-item-name">
                      {isAr ? item.name_ar || item.name_en : item.name_en}
                    </p>
                    <p className="cart-item-type">
                      {item.type === "bundle"
                        ? text.bundle
                        : item.type === "digital"
                          ? text.digital
                          : text.productType}
                    </p>
                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => removeItem(item.type, item.id)}
                    >
                      {text.remove}
                    </button>
                  </div>
                </div>

                <div className="cart-quantity">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.type, item.id, item.quantity - 1)
                    }
                    aria-label={isAr ? "تقليل الكمية" : "Decrease quantity"}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.type, item.id, item.quantity + 1)
                    }
                    aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
                  >
                    +
                  </button>
                </div>

                <span className="cart-item-price">
                  {item.price.toLocaleString()} DA
                </span>
                <strong className="cart-item-total">
                  {(item.price * item.quantity).toLocaleString()} DA
                </strong>
              </article>
            ))}

            <Link href="/shop" className="cart-continue">
              ← {text.continue}
            </Link>
          </section>

          <aside className="checkout-summary cart-summary">
            <h2 className={isAr ? "font-arabic-heading" : "font-heading"}>
              {text.orderSummary}
            </h2>
            <SummaryLine
              label={`${text.subtotal} (${itemCount})`}
              value={`${subtotal.toLocaleString()} DA`}
            />
            <label className="gift-note-option">
              <span className="gift-note-check">
                <input
                  type="checkbox"
                  checked={giftNotes}
                  onChange={(event) => setGiftNotes(event.target.checked)}
                />
                <GiftIcon />
              </span>
              <span className="gift-note-copy">
                <strong>{text.giftNote}</strong>
                <small>{text.giftNoteHint}</small>
              </span>
              <b>{text.giftNoteFee}</b>
            </label>
            {giftNotes && (
              <textarea
                className="gift-note-input"
                value={giftNoteText}
                onChange={(event) => setGiftNoteText(event.target.value)}
                placeholder={text.giftNotePlaceholder}
                rows={3}
                maxLength={240}
              />
            )}
            <SummaryLine label={text.shipping} value={text.atCheckout} />
            {giftNoteFee > 0 && (
              <SummaryLine
                label={text.giftNote}
                value={`${giftNoteFee.toLocaleString()} DA`}
              />
            )}
            <div className="checkout-total">
              <span>{text.total}</span>
              <strong>{(subtotal + giftNoteFee).toLocaleString()} DA</strong>
            </div>
            <p className="checkout-secure">{text.secure}</p>
            <Link
              href="/checkout"
              className="checkout-submit cart-checkout-link"
            >
              {text.checkout}
            </Link>
            <Link href="/shop" className="cart-summary-continue">
              {text.continue}
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SummaryLine({ label, value }) {
  return (
    <div className="summary-line">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
