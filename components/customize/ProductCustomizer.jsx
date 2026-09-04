"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import ProductMockup from "./ProductMockup";

const CURRENCY = { en: "DA", ar: "دج" };

const PRODUCT_CONFIG = {
  poster: {
    type: "custom-poster",
    title: {
      en: "Make a poster\nthat feels like you.",
      ar: "اصنع ملصقاً\nيشبهك.",
    },
    product: { en: "Custom poster", ar: "ملصق مخصص" },
    intro: {
      en: "Choose an image and we’ll turn it into a piece worth living with.",
      ar: "اختر صورة وسنحوّلها إلى قطعة تستحق أن تعيش معها.",
    },
    fallbackImage: "/images/customize/poster-card.jpg",
    steps: ["image"],
    basePrice: 1200,
    options: [],
  },
  frame: {
    type: "custom-frame",
    title: {
      en: "Frame a moment\nworth keeping.",
      ar: "أطر لحظة\nتستحق الحفظ.",
    },
    product: { en: "Wall frame", ar: "إطار حائط" },
    intro: {
      en: "Select the size, choose a frame tone, and add the image that belongs on your wall.",
      ar: "اختر الحجم واللون ثم أضف الصورة التي تستحق مكاناً على حائطك.",
    },
    fallbackImage: "/images/customize/frame-card.jpg",
    steps: ["size", "color", "image"],
    basePrice: 1800,
    options: [
      {
        id: "a5",
        en: "A5",
        ar: "A5",
        metaEn: "148 × 210 mm",
        metaAr: "148 × 210 مم",
        delta: 0,
      },
      {
        id: "a4",
        en: "A4",
        ar: "A4",
        metaEn: "210 × 297 mm",
        metaAr: "210 × 297 مم",
        delta: 450,
        tagEn: "Most popular",
        tagAr: "الأكثر طلباً",
      },
      {
        id: "a3",
        en: "A3",
        ar: "A3",
        metaEn: "297 × 420 mm",
        metaAr: "297 × 420 مم",
        delta: 900,
      },
    ],
  },
  bookmark: {
    type: "custom-bookmark",
    title: {
      en: "Mark the page.\nKeep the feeling.",
      ar: "علّم الصفحة.\nواحتفظ بالشعور.",
    },
    product: { en: "Custom bookmark", ar: "فاصل كتاب مخصص" },
    intro: {
      en: "Choose an image, then decide whether your bookmark gets a soft thread to come back to.",
      ar: "اختر صورة ثم قرر إن كنت تريد خيطاً ناعماً يعود بك إلى الصفحة.",
    },
    fallbackImage: "/images/customize/bookmark-card.jpg",
    steps: ["image", "thread"],
    basePrice: 650,
    options: [],
  },
};

const FRAME_COLORS = [
  { id: "white", labelEn: "White", labelAr: "أبيض", value: "#f5f1e9" },
  { id: "black", labelEn: "Black", labelAr: "أسود", value: "#232321" },
];

const THREAD_COLORS = [
  {
    id: "terracotta",
    labelEn: "Terracotta",
    labelAr: "طوبي",
    value: "#bd684b",
  },
  { id: "sage", labelEn: "Sage", labelAr: "مريمي", value: "#78927c" },
  { id: "ink", labelEn: "Ink", labelAr: "حبر", value: "#33415c" },
  { id: "sand", labelEn: "Sand", labelAr: "رملي", value: "#c9a876" },
];

const STEP_LABELS = {
  size: { en: "Size", ar: "الحجم" },
  color: { en: "Frame", ar: "الإطار" },
  image: { en: "Image", ar: "الصورة" },
  thread: { en: "Thread", ar: "الخيط" },
};

function compressImage(file, maxSide = 1400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(
          1,
          maxSide / Math.max(image.width, image.height),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas
          .getContext("2d")
          .drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function StepIcon({ index }) {
  return <span className="custom-step-icon">{index + 1}</span>;
}

export default function ProductCustomizer({ productKey }) {
  const config = PRODUCT_CONFIG[productKey] || PRODUCT_CONFIG.poster;
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const router = useRouter();
  const isAr = lang === "ar";
  const currency = CURRENCY[lang];
  const fileInputRef = useRef(null);

  const [activeStep, setActiveStep] = useState(config.steps[0]);
  const [image, setImage] = useState(null);
  const [sizeId, setSizeId] = useState("a4");
  const [frameColor, setFrameColor] = useState("white");
  const [threadMode, setThreadMode] = useState("with");
  const [threadColor, setThreadColor] = useState(THREAD_COLORS[0].value);
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState("");
  const [added, setAdded] = useState(false);

  const size =
    config.options.find((option) => option.id === sizeId) || config.options[0];
  const color =
    FRAME_COLORS.find((option) => option.id === frameColor) || FRAME_COLORS[0];
  const selectedThread =
    THREAD_COLORS.find((option) => option.value === threadColor) ||
    THREAD_COLORS[0];
  const unitPrice =
    config.basePrice +
    (size?.delta || 0) +
    (productKey === "bookmark" && threadMode === "with" ? 100 : 0);
  const total = unitPrice * quantity;
  const activeIndex = config.steps.indexOf(activeStep);

  const copy = useMemo(
    () => ({
      back: isAr ? "العودة إلى الاستوديو" : "Back to the studio",
      
      upload: isAr ? "اختيار صورة" : "Choose an image",
      replace: isAr ? "استبدال الصورة" : "Replace image",
      remove: isAr ? "إزالة" : "Remove",
      build: isAr ? "ملخص طلبك" : "Your build",
      total: isAr ? "الإجمالي" : "Total",
      quantity: isAr ? "الكمية" : "Quantity",
      add: isAr ? "أضف إلى السلة" : "Add to cart",
      added: isAr ? "تمت الإضافة ✓" : "Added to cart ✓",
      buy: isAr ? "اشتر الآن" : "Buy now",
      shipping: isAr ? "يُشحن خلال 3–5 أيام عمل" : "Ships in 3–5 studio days",
      imageHint: isAr
        ? "ارفع صورة واضحة، وسنضبطها على المنتج تلقائياً."
        : "Upload a clear image and we’ll fit it to the product automatically.",
      imageError: isAr
        ? "الرجاء اختيار ملف صورة أقل من 8 ميغا."
        : "Please choose an image file under 8MB.",
      noThread: isAr ? "بدون خيط" : "Without thread",
      withThread: isAr ? "مع خيط" : "With thread",
      color: isAr ? "اللون" : "Color",
      format: isAr ? "الحجم" : "Size",
    }),
    [isAr],
  );

  const handleImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
      setImageError(copy.imageError);
      return;
    }
    try {
      setImageError("");
      setImage(await compressImage(file));
    } catch {
      setImageError(copy.imageError);
    }
  };

  const buildBody = () => ({
    id: `${productKey}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: config.type,
    name_en: `${config.product.en}${productKey === "frame" ? ` — ${size.en} ${frameColor}` : ""}`,
    name_ar: `${config.product.ar}${productKey === "frame" ? ` — ${size.ar} ${frameColor === "white" ? "أبيض" : "أسود"}` : ""}`,
    price: unitPrice,
    image: image || config.fallbackImage,
    build: {
      product: productKey,
      image: image || "",
      imagePreview: image || config.fallbackImage,
      ...(productKey === "frame"
        ? { size: size.id, frameColor, frameColorHex: color.value }
        : {}),
      ...(productKey === "bookmark"
        ? {
            threadMode,
            threadColor: selectedThread.labelEn,
            threadColorHex: threadColor,
          }
        : {}),
    },
  });

  const handleAdd = () => {
    addItem(buildBody(), quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuy = () => {
    addItem(buildBody(), quantity);
    router.push("/checkout");
  };

  const moveStep = (delta) => {
    const next = config.steps[activeIndex + delta];
    if (next) setActiveStep(next);
  };

  return (
    <main
      className={`custom-page custom-page-${productKey}`}
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="custom-page-header">
        <a className="custom-back" href="/customize">
          ← {copy.back}
        </a>
        <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
          {config.title[lang].split("\n").map((line, index) => (
            <span key={line}>
              {index > 0 && <br />} {line}
            </span>
          ))}
        </h1>
        <p className="custom-intro">{config.intro[lang]}</p>
      </div>

      <div className="custom-step-tabs" role="tablist" aria-label={copy.choose}>
        {config.steps.map((step, index) => (
          <button
            key={step}
            type="button"
            role="tab"
            aria-selected={activeStep === step}
            className={`custom-step-tab ${activeStep === step ? "active" : ""} ${index < activeIndex ? "done" : ""}`}
            onClick={() => setActiveStep(step)}
          >
            <StepIcon index={index} />
            <span>{STEP_LABELS[step][lang]}</span>
          </button>
        ))}
      </div>

      <div className="custom-layout">
        <section className="custom-options">
          {activeStep === "size" && productKey === "frame" && (
            <div className="custom-section">
              <p className="custom-section-kicker">{copy.choose}</p>
              <h2>{isAr ? "اختر مقاس الإطار" : "Choose a frame size"}</h2>
              <div className="custom-option-list">
                {config.options.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    className={`custom-option-row ${sizeId === option.id ? "selected" : ""}`}
                    onClick={() => setSizeId(option.id)}
                  >
                    <span className="custom-radio" />
                    <span>
                      <strong>{isAr ? option.ar : option.en}</strong>
                      <small>{isAr ? option.metaAr : option.metaEn}</small>
                    </span>
                    <em>
                      {option.delta
                        ? `+${option.delta.toLocaleString()} ${currency}`
                        : "Included"}
                    </em>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeStep === "color" && productKey === "frame" && (
            <div className="custom-section">
              <p className="custom-section-kicker">{copy.choose}</p>
              <h2>{isAr ? "اختر لون الإطار" : "Choose a frame tone"}</h2>
              <p className="custom-hint">
                {isAr
                  ? "إطارك متوفر بلونين فقط، أبيض أو أسود."
                  : "Your frame is available in two quiet tones: white or black."}
              </p>
              <div className="custom-swatch-grid">
                {FRAME_COLORS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`custom-swatch-choice ${frameColor === option.id ? "selected" : ""}`}
                    onClick={() => setFrameColor(option.id)}
                  >
                    <span
                      className={`custom-swatch custom-swatch-${option.id}`}
                    />
                    <span>{isAr ? option.labelAr : option.labelEn}</span>
                    <small>
                      {option.id === "white" ? "#F5F1E9" : "#232321"}
                    </small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeStep === "image" && (
            <div className="custom-section">
              <p className="custom-section-kicker">{copy.choose}</p>
              <h2>{isAr ? "أضف صورتك" : "Add your image"}</h2>
              <p className="custom-hint">{copy.imageHint}</p>
              <div className={`custom-upload ${image ? "has-image" : ""}`}>
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt={isAr ? "الصورة المختارة" : "Selected artwork"}
                  />
                ) : (
                  <span className="custom-upload-mark">+</span>
                )}
                <div className="custom-upload-copy">
                  <strong>
                    {image
                      ? isAr
                        ? "صورتك جاهزة"
                        : "Your image is ready"
                      : copy.upload}
                  </strong>
                  <small>
                    {image
                      ? isAr
                        ? "تظهر مباشرة في المعاينة"
                        : "It appears in the preview instantly"
                      : "JPG, PNG · 8MB max"}
                  </small>
                </div>
                <button
                  type="button"
                  className="custom-secondary-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {image ? copy.replace : copy.upload}
                </button>
                {image && (
                  <button
                    type="button"
                    className="custom-text-btn"
                    onClick={() => setImage(null)}
                  >
                    {copy.remove}
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  hidden
                />
              </div>
              {imageError && <p className="custom-error">{imageError}</p>}
            </div>
          )}

          {activeStep === "thread" && productKey === "bookmark" && (
            <div className="custom-section">
              <p className="custom-section-kicker">{copy.choose}</p>
              <h2>{isAr ? "أضف لمسة الخيط" : "Add a thread detail"}</h2>
              <div className="custom-segmented">
                <button
                  type="button"
                  className={threadMode === "with" ? "active" : ""}
                  onClick={() => setThreadMode("with")}
                >
                  {copy.withThread}
                  <small>+100 {currency}</small>
                </button>
                <button
                  type="button"
                  className={threadMode === "without" ? "active" : ""}
                  onClick={() => setThreadMode("without")}
                >
                  {copy.noThread}
                  <small>{isAr ? "مدرج" : "Included"}</small>
                </button>
              </div>
              {threadMode === "with" && (
                <div className="custom-thread-colors">
                  <p>{isAr ? "لون الخيط" : "Thread color"}</p>
                  <div>
                    {THREAD_COLORS.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        aria-label={option.labelEn}
                        className={`custom-thread-swatch ${threadColor === option.value ? "selected" : ""}`}
                        style={{ background: option.value }}
                        onClick={() => setThreadColor(option.value)}
                      />
                    ))}
                  </div>
                  <small>
                    {isAr ? selectedThread.labelAr : selectedThread.labelEn}
                  </small>
                </div>
              )}
            </div>
          )}

          <div className="custom-step-nav">
            <button
              type="button"
              className="custom-text-btn"
              onClick={() => moveStep(-1)}
              disabled={activeIndex === 0}
            >
              ← {isAr ? "رجوع" : "Back"}
            </button>
            {activeIndex < config.steps.length - 1 && (
              <button
                type="button"
                className="custom-dark-btn"
                onClick={() => moveStep(1)}
              >
                {isAr ? "الخطوة التالية" : "Next step"} →
              </button>
            )}
          </div>
        </section>

        <aside className="custom-preview-panel">
          <ProductMockup
            productKey={productKey}
            image={image}
            imageLabel={isAr ? "صورتك" : "Your image"}
            frameColor={frameColor}
            sizeId={sizeId}
            threadMode={threadMode}
            threadColor={threadColor}
          />
          <div className="custom-build-card">
            <div className="custom-build-heading">
              <span>{copy.build}</span>
              <span>{config.product[lang]}</span>
            </div>
            {productKey === "frame" && (
              <BuildRow
                label={copy.format}
                value={size?.[lang === "ar" ? "ar" : "en"]}
              />
            )}
            {productKey === "frame" && (
              <BuildRow
                label={copy.color}
                value={isAr ? color.labelAr : color.labelEn}
                color={color.value}
              />
            )}
            {productKey === "bookmark" && (
              <BuildRow
                label={isAr ? "الخيط" : "Thread"}
                value={
                  threadMode === "with"
                    ? isAr
                      ? selectedThread.labelAr
                      : selectedThread.labelEn
                    : copy.noThread
                }
                color={threadMode === "with" ? threadColor : null}
              />
            )}
            <div className="custom-quantity-row">
              <span>{copy.quantity}</span>
              <div>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  −
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="custom-total-row">
              <span>{copy.total}</span>
              <strong>
                {total.toLocaleString()} {currency}
              </strong>
            </div>
            <button
              type="button"
              className="custom-primary-btn"
              onClick={handleAdd}
            >
              {added ? copy.added : copy.add}
            </button>
            <button
              type="button"
              className="custom-buy-btn"
              onClick={handleBuy}
            >
              {copy.buy} →
            </button>
            <p className="custom-shipping-note">{copy.shipping}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function BuildRow({ label, value, color }) {
  return (
    <div className="custom-build-row">
      <span>{label}</span>
      <strong>
        {color && (
          <i className="custom-build-color" style={{ background: color }} />
        )}
        {value}
      </strong>
    </div>
  );
}
