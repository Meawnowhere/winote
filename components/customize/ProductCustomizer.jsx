"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { compressImageToBlob, uploadCustomImage } from "@/lib/uploadCustomImage";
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
    steps: ["size", "image"],
    basePrice: 100,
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
        delta: 100,
        tagEn: "Most popular",
        tagAr: "الأكثر طلباً",
      },
      {
        id: "a3",
        en: "A3",
        ar: "A3",
        metaEn: "297 × 420 mm",
        metaAr: "297 × 420 مم",
        delta: 300,
      },
    ],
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
    basePrice: 800,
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
        delta: 400,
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
    basePrice: 140,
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

function StepIcon({ index }) {
  return <span className="custom-step-icon">{index + 1}</span>;
}

export default function ProductCustomizer({ productKey, threadColors }) {
  const config = PRODUCT_CONFIG[productKey] || PRODUCT_CONFIG.poster;
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const router = useRouter();
  const isAr = lang === "ar";
  const currency = CURRENCY[lang];
  const fileInputRef = useRef(null);

  // Admin-managed colors from Supabase, falling back to the built-in
  // defaults if the table is empty or hasn't been created yet.
  const threadColorOptions =
    threadColors && threadColors.length ? threadColors : THREAD_COLORS;

  const [activeStep, setActiveStep] = useState(config.steps[0]);
  const [image, setImage] = useState(null); // instant local preview (blob: URL)
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null); // real hosted URL, used in the cart
  const [uploading, setUploading] = useState(false);
  const [sizeId, setSizeId] = useState("a4");
  const [frameColor, setFrameColor] = useState("white");
  const [threadMode, setThreadMode] = useState("with");
  const [threadColor, setThreadColor] = useState(threadColorOptions[0].value);
  const [quantity, setQuantity] = useState(1);
  const [imageErrorKey, setImageErrorKey] = useState("");
  const [added, setAdded] = useState(false);
  const [validationErrorKey, setValidationErrorKey] = useState("");

  const size =
    config.options.find((option) => option.id === sizeId) || config.options[0];
  const color =
    FRAME_COLORS.find((option) => option.id === frameColor) || FRAME_COLORS[0];
  const selectedThread =
    threadColorOptions.find((option) => option.value === threadColor) ||
    threadColorOptions[0];
  const unitPrice =
    config.basePrice +
    (size?.delta || 0) +
    (productKey === "bookmark" && threadMode === "with" ? 10 : 0);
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
      shipping: isAr
        ? "يتم تجهيز الطلبات خلال 24 ساعة إلى 3 أيام عمل"
        : "Orders are prepared within 24 hours to 3 business days",
      imageHint: isAr
        ? "ارفع صورة واضحة، وسنضبطها على المنتج تلقائياً."
        : "Upload a clear image and we’ll fit it to the product automatically.",
      imageError: isAr
        ? "تعذّر رفع الصورة. الرجاء اختيار صورة أقل من 8 ميغابايت، أو أرسلها إلى بريدنا winote03@gmail.com وسنضيفها لطلبك."
        : "Couldn't upload that image. Please choose one under 8MB, or email it to us at winote03@gmail.com and we'll add it to your order.",
      noThread: isAr ? "بدون خيط" : "Without thread",
      withThread: isAr ? "مع خيط" : "With thread",
      color: isAr ? "اللون" : "Color",
      format: isAr ? "الحجم" : "Size",
      chooseFirst: isAr
        ? "يرجى اختيار صورة قبل المتابعة."
        : "Please choose an image before continuing.",
      stillUploading: isAr
        ? "الصورة لا تزال قيد الرفع، يرجى الانتظار قليلاً."
        : "Your image is still uploading — please wait a moment.",
    }),
    [isAr],
  );

  // Errors are held as keys and looked up here, so a message raised in one
  // language is re-rendered in the other the moment the customer switches —
  // holding the resolved string in state left stale English on the Arabic page.
  const imageError = imageErrorKey ? copy[imageErrorKey] : "";
  const validationError = validationErrorKey ? copy[validationErrorKey] : "";

  const handleImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
      setImageErrorKey("imageError");
      return;
    }
    try {
      setImageErrorKey("");
      setValidationErrorKey("");
      const { blob, previewUrl } = await compressImageToBlob(file);
      setImage(previewUrl); // shows instantly, no network wait
      setUploadedImageUrl(null);
      setUploading(true);
      const publicUrl = await uploadCustomImage(blob, { folder: productKey });
      setUploadedImageUrl(publicUrl);
    } catch (err) {
      console.error("ProductCustomizer: image upload failed", err);
      setImageErrorKey("imageError");
    } finally {
      setUploading(false);
    }
  };

  const buildBody = () => ({
    id: `${productKey}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: config.type,
    name_en: `${config.product.en}${productKey === "frame" ? ` — ${size.en} ${frameColor}` : ""}${productKey === "poster" ? ` — ${size.en}` : ""}`,
    name_ar: `${config.product.ar}${productKey === "frame" ? ` — ${size.ar} ${frameColor === "white" ? "أبيض" : "أسود"}` : ""}${productKey === "poster" ? ` — ${size.ar}` : ""}`,
    price: unitPrice,
    image: uploadedImageUrl || config.fallbackImage,
    build: {
      product: productKey,
      image: uploadedImageUrl || "",
      ...(productKey === "frame"
        ? { size: size.id, frameColor, frameColorHex: color.value }
        : {}),
      ...(productKey === "poster" ? { size: size.id } : {}),
      ...(productKey === "bookmark"
        ? {
            threadMode,
            threadColor: selectedThread.labelEn,
            threadColorHex: threadColor,
          }
        : {}),
    },
  });

  const requiresImage = config.steps.includes("image");

  const validateBeforeCart = () => {
    if (requiresImage && !image) {
      setValidationErrorKey("chooseFirst");
      setActiveStep("image");
      return false;
    }
    if (requiresImage && uploading) {
      setValidationErrorKey("stillUploading");
      setActiveStep("image");
      return false;
    }
    if (requiresImage && image && !uploadedImageUrl) {
      // upload failed silently or was interrupted — don't let a broken
      // link end up in someone's cart
      setValidationErrorKey("imageError");
      setActiveStep("image");
      return false;
    }
    setValidationErrorKey("");
    return true;
  };

  const handleAdd = () => {
    if (!validateBeforeCart()) return;
    addItem(buildBody(), quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuy = () => {
    if (!validateBeforeCart()) return;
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
          {activeStep === "size" && (productKey === "frame" || productKey === "poster") && (
            <div className="custom-section">
              <p className="custom-section-kicker">{copy.choose}</p>
              <h2>
                {productKey === "frame"
                  ? isAr
                    ? "اختر مقاس الإطار"
                    : "Choose a frame size"
                  : isAr
                    ? "اختر مقاس البوستر"
                    : "Choose a poster size"}
              </h2>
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
                      ? uploading
                        ? isAr
                          ? "جارٍ رفع صورتك..."
                          : "Uploading your image…"
                        : isAr
                          ? "صورتك جاهزة"
                          : "Your image is ready"
                      : copy.upload}
                  </strong>
                  <small>
                    {image
                      ? uploading
                        ? isAr
                          ? "لحظات ويصبح بإمكانك المتابعة"
                          : "Just a moment before you continue"
                        : isAr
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
                    onClick={() => {
                      setImage(null);
                      setUploadedImageUrl(null);
                    }}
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
                  <small>+10 {currency}</small>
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
                    {threadColorOptions.map((option) => (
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
            emptyLabel={
              isAr ? "ستظهر صورتك هنا" : "Your image appears here"
            }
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
            {(productKey === "frame" || productKey === "poster") && (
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
            {validationError && (
              <p
                className="custom-error"
                role="alert"
                style={{ marginBottom: "0.75rem" }}
              >
                {validationError}
              </p>
            )}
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
