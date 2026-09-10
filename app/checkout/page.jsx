"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { wilayas } from "@/lib/wilayas";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { submitOrder } from "./actions";
import GiftIcon from "@/components/GiftIcon";
import { sendDigitalOrderEmail } from "@/app/digital-downloads/actions";

const copy = {
  en: {
    title: "Checkout",
    contact: "Contact information",
    firstName: "First name",
    lastName: "Last name",
    phone: "Phone number",
    instagram: "Instagram (optional)",
    delivery: "Delivery information",
    wilaya: "Wilaya",
    commune: "Commune",
    address: "Full address",
    method: "Delivery method",
    home: "Home delivery",
    office: "Office delivery",
    note: "Add an order note",
    notePlaceholder: "Add a note about your order (optional)",
    giftNote: "Add gift notes",
    giftNoteHint: "A small note for someone special",
    giftNotePlaceholder: "Write your gift note (optional)",
    giftNoteFee: "+50 DA",
    digitalTitle: "Your free downloads",
    digitalIntro:
      "Enter your email and we’ll send the download links automatically.",
    digitalTitlePaid: "Almost there",
    digitalIntroPaid:
      "Enter your email to receive your download links. We'll follow up separately to confirm payment for this order.",
    digitalEmail: "Email address",
    digitalEmailPlaceholder: "you@example.com",
    digitalSubmit: "Send my downloads",
    digitalSending: "Sending...",
    digitalSuccessTitle: "Check your inbox",
    digitalSuccessText: "Your download links have been sent to",
    digitalContinue: "Continue browsing",
    digitalEmailError: "Please enter a valid email address.",
    digitalSendError:
      "We could not send the download right now. Please try again.",
    summary: "Order summary",
    total: "Total",
    subtotal: "Subtotal",
    shipping: "Shipping",
    confirm: "Confirm order",
    secure:
      "After clicking “Confirm order”, we will contact you to confirm the details.",
    chooseWilaya: "Select your wilaya",
    chooseCommune: "Select your commune",
    required: "Required",
    invalidPhone: "Enter a valid 10-digit phone number",
    selectWilaya: "Please select a wilaya",
    selectCommune: "Please select a commune",
    selectDelivery: "Select a wilaya to see delivery price",
    loading: "Confirming...",
    currency: "DA",
    submitError:
      "Something went wrong while placing your order. Please try again.",
  },
  ar: {
    title: "تأكيد الطلب",
    contact: "معلومات الاتصال",
    firstName: "الاسم",
    lastName: "اللقب",
    phone: "رقم الهاتف",
    instagram: "انستغرام (اختياري)",
    delivery: "معلومات التوصيل",
    wilaya: "الولاية",
    commune: "البلدية",
    address: "العنوان",
    method: "طريقة التوصيل",
    home: "توصيل للمنزل",
    office: "توصيل للمكتب",
    note: "إضافة ملاحظة للطلب",
    notePlaceholder: "أضف ملاحظة حول طلبك (اختياري)",
    giftNote: "إضافة ملاحظات هدية",
    giftNoteHint: "ملاحظة صغيرة لشخص مميز",
    giftNotePlaceholder: "اكتب ملاحظة الهدية (اختياري)",
    giftNoteFee: "+50 دج",
    digitalTitle: "تحميلاتك المجانية",
    digitalIntro: "أدخل بريدك الإلكتروني وسنرسل روابط التحميل تلقائياً.",
    digitalTitlePaid: "خطوة أخيرة",
    digitalIntroPaid:
      "أدخل بريدك الإلكتروني لاستلام روابط التحميل. سنتواصل معك لاحقاً لتأكيد الدفع لهذا الطلب.",
    digitalEmail: "البريد الإلكتروني",
    digitalEmailPlaceholder: "you@example.com",
    digitalSubmit: "إرسال تحميلاتي",
    digitalSending: "جارٍ الإرسال...",
    digitalSuccessTitle: "تحقق من بريدك الإلكتروني",
    digitalSuccessText: "تم إرسال روابط التحميل إلى",
    digitalContinue: "متابعة التصفح",
    digitalEmailError: "يرجى إدخال بريد إلكتروني صالح.",
    digitalSendError: "تعذر إرسال التحميل الآن. حاول مرة أخرى.",
    summary: "ملخص الطلب",
    total: "المجموع",
    subtotal: "المجموع الفرعي",
    shipping: "التوصيل",
    confirm: "تأكيد الطلب",
    secure: "بعد الضغط على «تأكيد الطلب» سنتواصل معك لتأكيد التفاصيل.",
    chooseWilaya: "اختر الولاية",
    chooseCommune: "اختر البلدية",
    required: "مطلوب",
    invalidPhone: "أدخل رقم هاتف صحيح مكوّن من 10 أرقام",
    selectWilaya: "يرجى اختيار الولاية",
    selectCommune: "يرجى اختيار البلدية",
    selectDelivery: "اختر الولاية لمعرفة سعر التوصيل",
    loading: "جارٍ التأكيد...",
    currency: "دج",
    submitError: "حدث خطأ أثناء تأكيد طلبك. حاول مرة أخرى.",
  },
};

function formatPrice(value, currency) {
  return `${value.toLocaleString()} ${currency}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const text = copy[lang];
  const {
    items: rawCartItems,
    subtotal,
    clearCart,
    giftNotes,
    setGiftNotes,
    giftNoteFee,
    giftNoteText,
    setGiftNoteText,
    hydrated,
  } = useCart();
  const cartItems = rawCartItems.map((item) => ({
    id: `${item.type}-${item.id}`,
    productId: item.id,
    type: item.type,
    name: item.name_en,
    nameAr: item.name_ar,
    price: item.price,
    quantity: item.quantity,
    image: item.image,
    build: item.build || null,
  }));
  const [deliveryType, setDeliveryType] = useState("home");
  const [selectedWilaya, setSelectedWilaya] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState({});
  const [digitalEmail, setDigitalEmail] = useState("");
  const [digitalLoading, setDigitalLoading] = useState(false);
  const [digitalError, setDigitalError] = useState("");
  const [digitalSuccessEmail, setDigitalSuccessEmail] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    commune: "",
    address: "",
    instagram: "",
    notes: "",
  });

  const wilayaData = wilayas.find((w) => w.name === selectedWilaya);
  const availableCommunes = wilayaData?.communes ?? [];
  const deliveryPrice = wilayaData
    ? deliveryType === "home"
      ? wilayaData.delivery_home
      : wilayaData.delivery_office
    : 0;
  const isDigitalOnlyOrder =
    cartItems.length > 0 && rawCartItems.every((item) => item.type === "digital");
  const orderGiftNoteFee = isDigitalOnlyOrder ? 0 : giftNoteFee;
  const total = subtotal + deliveryPrice + orderGiftNoteFee;

  const updateField = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    ["firstName", "lastName", "phone", "address"].forEach((field) => {
      if (!form[field].trim()) nextErrors[field] = text.required;
    });
    if (form.phone.trim() && !/^\d{10}$/.test(form.phone.trim())) {
      nextErrors.phone = text.invalidPhone;
    }
    if (!selectedWilaya) nextErrors.wilaya = text.selectWilaya;
    if (!form.commune) nextErrors.commune = text.selectCommune;
    if (
      form.commune &&
      !availableCommunes.some((commune) => commune.name === form.commune)
    ) {
      nextErrors.commune = text.selectCommune;
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cartItems.length === 0) {
      setSubmitError(text.submitError);
      return;
    }
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setSubmitError("");
    setLoading(true);
    try {
      const result = await submitOrder({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        instagram: form.instagram.trim(),
        wilaya: selectedWilaya,
        commune: form.commune,
        address: form.address.trim(),
        deliveryType,
        deliveryPrice,
        notes: showNote ? form.notes.trim() : "",
        giftNotes,
        giftNoteText,
        items: cartItems.map((item) => ({
          name: item.name,
          nameAr: item.nameAr,
          quantity: item.quantity,
          price: item.price,
          build: item.build,
        })),
        subtotal,
        total,
      });

      if (result?.error) {
        setSubmitError(text.submitError);
        setLoading(false);
        return;
      }

      router.push(`/order-confirmed?order=${result.orderNumber}`);
      clearCart();
    } catch (err) {
      console.error("Checkout submit failed", err);
      setSubmitError(text.submitError);
      setLoading(false);
    }
  };

  const handleDigitalSubmit = async (event) => {
    event.preventDefault();
    const email = digitalEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setDigitalError(text.digitalEmailError);
      return;
    }

    setDigitalError("");
    setDigitalLoading(true);
    try {
      const uniqueProducts = [
        ...new Map(
          rawCartItems.map((item) => [String(item.id), item]),
        ).values(),
      ];
      const results = await Promise.all(
        uniqueProducts.map((item) => sendDigitalOrderEmail(item.id, email)),
      );
      const failed = results.find((result) => !result?.success);
      if (failed) {
        setDigitalError(failed.error || text.digitalSendError);
        return;
      }
      clearCart();
      setDigitalSuccessEmail(email);
    } catch (error) {
      console.error("Digital checkout failed", error);
      setDigitalError(text.digitalSendError);
    } finally {
      setDigitalLoading(false);
    }
  };

  if (!hydrated) return null;

  if (digitalSuccessEmail) {
    return (
      <main
        className="checkout-page digital-checkout"
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="checkout-shell">
          <div className="digital-checkout-success standalone">
            <p className="checkout-heading-eyebrow">
              {isAr ? "المجموعة الرقمية" : "Digital collection"}
            </p>
            <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
              {text.digitalSuccessTitle}
            </h1>
            <p>
              {text.digitalSuccessText} <strong>{digitalSuccessEmail}</strong>.
            </p>
            <Link href="/digital-downloads" className="checkout-submit">
              {text.digitalContinue}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main
        className="checkout-page"
        dir={isAr ? "rtl" : "ltr"}
        style={{ padding: "4rem 2rem", textAlign: "center" }}
      >
        <p>{isAr ? "سلتك فارغة." : "Your cart is empty."}</p>
      </main>
    );
  }

  if (isDigitalOnlyOrder) {
    return (
      <main
        className="checkout-page digital-checkout"
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="checkout-shell">
          <div className="digital-checkout-layout">
            <form
              className="digital-checkout-form"
              onSubmit={handleDigitalSubmit}
              noValidate
            >
              <p className="checkout-heading-eyebrow">
                {isAr ? "المجموعة الرقمية" : "Digital collection"}
              </p>
              {digitalSuccessEmail ? (
                <div className="digital-checkout-success">
                  <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
                    {text.digitalSuccessTitle}
                  </h1>
                  <p>
                    {text.digitalSuccessText}{" "}
                    <strong>{digitalSuccessEmail}</strong>.
                  </p>
                  <Link href="/digital-downloads" className="checkout-submit">
                    {text.digitalContinue}
                  </Link>
                </div>
              ) : (
                <>
                  <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
                    {subtotal > 0 ? text.digitalTitlePaid : text.digitalTitle}
                  </h1>
                  <p className="digital-checkout-intro">
                    {subtotal > 0 ? text.digitalIntroPaid : text.digitalIntro}
                  </p>
                  <label className="checkout-field">
                    <span>{text.digitalEmail}</span>
                    <input
                      type="email"
                      value={digitalEmail}
                      onChange={(event) => {
                        setDigitalEmail(event.target.value);
                        if (digitalError) setDigitalError("");
                      }}
                      placeholder={text.digitalEmailPlaceholder}
                      autoComplete="email"
                      required
                    />
                  </label>
                  {digitalError && (
                    <p className="checkout-error checkout-error-banner">
                      {digitalError}
                    </p>
                  )}
                  <button
                    className="checkout-submit digital-email-submit"
                    type="submit"
                    disabled={digitalLoading}
                  >
                    {digitalLoading ? text.digitalSending : text.digitalSubmit}
                  </button>
                </>
              )}
            </form>

            <aside className="checkout-summary">
              <h2 className={isAr ? "font-arabic-heading" : "font-heading"}>
                {text.summary}
              </h2>
              <div className="checkout-items">
                {cartItems.map((item) => (
                  <div className="checkout-item" key={item.id}>
                    <div className="checkout-item-image">
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={isAr ? item.nameAr : item.name}
                        />
                      )}
                      <span>{item.quantity}</span>
                    </div>
                    <div className="checkout-item-info">
                      <p>{isAr ? item.nameAr : item.name}</p>
                      <small>{formatPrice(item.price, text.currency)}</small>
                    </div>
                    <strong>
                      {formatPrice(item.price * item.quantity, text.currency)}
                    </strong>
                  </div>
                ))}
              </div>
              <SummaryLine
                label={text.total}
                value={formatPrice(subtotal, text.currency)}
              />
            </aside>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page" dir={isAr ? "rtl" : "ltr"}>
      <div className="checkout-shell">
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <CheckoutSection number="1" title={text.contact} isAr={isAr}>
              <div className="checkout-fields checkout-fields-two">
                <Field
                  label={text.firstName}
                  name="firstName"
                  value={form.firstName}
                  onChange={updateField}
                  error={errors.firstName}
                  isAr={isAr}
                />
                <Field
                  label={text.lastName}
                  name="lastName"
                  value={form.lastName}
                  onChange={updateField}
                  error={errors.lastName}
                  isAr={isAr}
                />
              </div>
              <Field
                label={text.phone}
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={updateField}
                error={errors.phone}
                isAr={isAr}
              />
              <Field
                label={text.instagram}
                name="instagram"
                value={form.instagram}
                onChange={updateField}
                isAr={isAr}
              />
            </CheckoutSection>

            <CheckoutSection number="2" title={text.delivery} isAr={isAr}>
              <div className="checkout-fields checkout-fields-two">
                <Field
                  label={text.wilaya}
                  name="wilaya"
                  value={selectedWilaya}
                  error={errors.wilaya}
                  isAr={isAr}
                  select
                  onChange={(event) => {
                    setSelectedWilaya(event.target.value);
                    setForm((current) => ({ ...current, commune: "" }));
                    setErrors((current) => ({
                      ...current,
                      wilaya: "",
                      commune: "",
                    }));
                  }}
                >
                  <option value="">{text.chooseWilaya}</option>
                  {wilayas.map((wilaya) => (
                    <option key={wilaya.code} value={wilaya.name}>
                      {wilaya.code} — {isAr ? wilaya.nameAr : wilaya.name}
                    </option>
                  ))}
                </Field>
                <Field
                  label={text.commune}
                  name="commune"
                  value={form.commune}
                  error={errors.commune}
                  isAr={isAr}
                  select
                  disabled={!selectedWilaya}
                  onChange={updateField}
                >
                  <option value="">
                    {selectedWilaya ? text.chooseCommune : text.selectWilaya}
                  </option>
                  {availableCommunes.map((commune) => (
                    <option key={commune.name} value={commune.name}>
                      {isAr ? commune.nameAr : commune.name}
                    </option>
                  ))}
                </Field>
              </div>
              <Field
                label={text.address}
                name="address"
                value={form.address}
                onChange={updateField}
                error={errors.address}
                isAr={isAr}
              />
            </CheckoutSection>

            <CheckoutSection number="3" title={text.method} isAr={isAr}>
              <div className="delivery-methods">
                <DeliveryOption
                  type="home"
                  label={text.home}
                  price={wilayaData?.delivery_home}
                  selected={deliveryType}
                  onChange={setDeliveryType}
                  text={text}
                />
                <DeliveryOption
                  type="office"
                  label={text.office}
                  price={wilayaData?.delivery_office}
                  selected={deliveryType}
                  onChange={setDeliveryType}
                  text={text}
                />
              </div>
              {!selectedWilaya && (
                <p className="checkout-hint">{text.selectDelivery}</p>
              )}
            </CheckoutSection>

            <label className="note-toggle">
              <input
                type="checkbox"
                checked={showNote}
                onChange={(event) => setShowNote(event.target.checked)}
              />
              <span>{text.note}</span>
            </label>
            {showNote && (
              <textarea
                className="checkout-note"
                name="notes"
                value={form.notes}
                onChange={updateField}
                placeholder={text.notePlaceholder}
                rows={3}
              />
            )}
            {submitError && (
              <p className="checkout-error checkout-error-banner">
                {submitError}
              </p>
            )}
            <button
              className="checkout-mobile-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? text.loading : text.confirm}
            </button>
          </form>

          <aside className="checkout-summary">
            <h2 className={isAr ? "font-arabic-heading" : "font-heading"}>
              {text.summary}
            </h2>
            <div className="checkout-items">
              {cartItems.map((item) => (
                <div className="checkout-item" key={item.id}>
                  <div className="checkout-item-image">
                    <Image
                      src={item.image}
                      alt={isAr ? item.nameAr : item.name}
                      fill
                      unoptimized
                      sizes="72px"
                    />
                    <span>{item.quantity}</span>
                  </div>
                  <div className="checkout-item-info">
                    <p className={isAr ? "font-arabic-body" : "font-body"}>
                      {isAr ? item.nameAr : item.name}
                    </p>
                    <small>{formatPrice(item.price, text.currency)}</small>
                  </div>
                  <strong>
                    {formatPrice(item.price * item.quantity, text.currency)}
                  </strong>
                </div>
              ))}
            </div>
            <SummaryLine
              label={text.subtotal}
              value={formatPrice(subtotal, text.currency)}
            />
            <SummaryLine
              label={text.shipping}
              value={
                deliveryPrice ? formatPrice(deliveryPrice, text.currency) : "—"
              }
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
            {giftNoteFee > 0 && (
              <SummaryLine
                label={text.giftNote}
                value={formatPrice(giftNoteFee, text.currency)}
              />
            )}
            <div className="checkout-total">
              <span>{text.total}</span>
              <strong>{formatPrice(total, text.currency)}</strong>
            </div>
            <p className="checkout-secure">{text.secure}</p>
            {submitError && (
              <p className="checkout-error checkout-error-banner">
                {submitError}
              </p>
            )}
            <button
              className="checkout-submit"
              type="button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? text.loading : text.confirm}
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}

function CheckoutSection({ number, title, children, isAr }) {
  return (
    <section className="checkout-section">
      <h2 className={isAr ? "font-arabic-heading" : "font-heading"}>
        <span>{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  isAr,
  select,
  children,
  type = "text",
  inputMode,
  maxLength,
  disabled = false,
}) {
  return (
    <label className="checkout-field">
      <span className={isAr ? "font-arabic" : "font-menu"}>{label}</span>
      {select ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={error ? "has-error" : ""}
        >
          {children}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          inputMode={inputMode}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          className={error ? "has-error" : ""}
        />
      )}
      {error && <small className="checkout-error">{error}</small>}
    </label>
  );
}

function DeliveryOption({ type, label, price, selected, onChange, text }) {
  return (
    <label className={`delivery-option${selected === type ? " selected" : ""}`}>
      <input
        type="radio"
        name="delivery"
        value={type}
        checked={selected === type}
        onChange={() => onChange(type)}
      />
      <span>{label}</span>
      <strong>{price ? formatPrice(price, text.currency) : "—"}</strong>
    </label>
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
