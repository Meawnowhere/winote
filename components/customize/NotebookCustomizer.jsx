"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { compressImageToBlob, uploadCustomImage } from "@/lib/uploadCustomImage";
import NotebookMockup from "./NotebookMockup";

const CURRENCY = { en: "DA", ar: "دج" };

const STEPS = [
  { key: "size", en: "Size", ar: "الحجم" },
  { key: "material", en: "Cover type", ar: "نوع الغلاف" },
  { key: "cover", en: "Cover", ar: "الغلاف" },
  { key: "pages", en: "Pages", ar: "الصفحات" },
  { key: "personalize", en: "Personalize", ar: "التخصيص" },
];

// All sizes ship with 200 pages.
const SIZES = [
  {
    id: "a7",
    en: "A7",
    ar: "A7",
    metaEn: "74 × 105 mm · 200 pages",
    metaAr: "74 × 105 مم · 200 صفحة",
    price: 300,
  },
  {
    id: "a6",
    en: "A6",
    ar: "A6",
    metaEn: "105 × 148 mm · 200 pages",
    metaAr: "105 × 148 مم · 200 صفحة",
    price: 500,
  },
  {
    id: "a5",
    en: "A5",
    ar: "A5",
    metaEn: "148 × 210 mm · 200 pages",
    metaAr: "148 × 210 مم · 200 صفحة",
    price: 1200,
    tagEn: "Most popular",
    tagAr: "الأكثر طلباً",
  },
  {
    id: "a4",
    en: "A4",
    ar: "A4",
    metaEn: "210 × 297 mm · 200 pages",
    metaAr: "210 × 297 مم · 200 صفحة",
    price: 1200,
  },
];

// Cover type only applies to A4 and A5. A7/A6 always use the regular cover.
const MATERIALS = [
  {
    id: "papier-photo",
    en: "Photo paper",
    ar: "ورق فوتوغرافي",
    metaEn: "Glossy photo-paper cover",
    metaAr: "غلاف ورق فوتوغرافي لامع",
    priceOverride: { a5: 1000, a4: 1200 },
  },
  {
    id: "cartoon",
    en: "Cardboard",
    ar: "كرتون",
    metaEn: "Sturdy cardboard cover",
    metaAr: "غلاف كرتوني متين",
    priceOverride: { a5: 1200, a4: 1200 },
  },
];

const PAGES = [
  {
    id: "dotted",
    en: "Dotted",
    ar: "منقط",
    metaEn: "For flexible layouts",
    metaAr: "لتصاميم مرنة",
    delta: 0,
  },
  {
    id: "lined",
    en: "Lined",
    ar: "مسطر",
    metaEn: "For everyday notes",
    metaAr: "للملاحظات اليومية",
    delta: 0,
  },
  {
    id: "grid",
    en: "Grid",
    ar: "مربعات",
    metaEn: "For plans & sketches",
    metaAr: "للتخطيط والرسم",
    delta: 100,
  },
  {
    id: "plain",
    en: "Plain",
    ar: "سادة",
    metaEn: "A blank beginning",
    metaAr: "بداية فارغة",
    delta: 0,
  },
  {
    id: "weekly",
    en: "Weekly planner",
    ar: "مخطط أسبوعي",
    metaEn: "A spread for every week",
    metaAr: "صفحة لكل أسبوع",
    delta: 150,
  },
];

// Quick-pick presets shown next to the RGB picker — a shortcut, not the only way to choose.
const PRESETS = [
  "#20211f",
  "#33415c",
  "#cf4a3c",
  "#6f9161",
  "#c9a876",
  "#f3ede2",
  "#e8c4c4",
  "#ffffff",
];

function PagePatternIcon({ id }) {
  return (
    <span className={`nbc-pattern-icon nbc-pattern-${id}`} aria-hidden="true" />
  );
}

function swatchDataUri(hex) {
  const cover = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#33415c";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='100' viewBox='0 0 80 100'><rect width='80' height='100' fill='#f3f0e8'/><rect x='13' y='4' width='59' height='92' rx='5' fill='${cover}'/><rect x='22' y='35' width='42' height='27' rx='2' fill='#f8f5ee' opacity='.94'/><text x='43' y='46' text-anchor='middle' font-family='Arial,sans-serif' font-size='4' font-weight='700' fill='#33415c'>WINOTE</text><text x='43' y='53' text-anchor='middle' font-family='Arial,sans-serif' font-size='3' fill='#33415c'>CUSTOM NOTEBOOK</text><g fill='#d4cfc1'><circle cx='13' cy='15' r='2'/><circle cx='13' cy='27' r='2'/><circle cx='13' cy='39' r='2'/><circle cx='13' cy='51' r='2'/><circle cx='13' cy='63' r='2'/><circle cx='13' cy='75' r='2'/><circle cx='13' cy='87' r='2'/></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function hexToRgb(hex) {
  const c = (hex || "#33415c").replace("#", "");
  const full =
    c.length === 3
      ? c
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : c;
  const r = parseInt(full.substring(0, 2), 16) || 0;
  const g = parseInt(full.substring(2, 4), 16) || 0;
  const b = parseInt(full.substring(4, 6), 16) || 0;
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  const toHex = (n) =>
    Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export default function NotebookCustomizer() {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const router = useRouter();
  const isAr = lang === "ar";
  const currency = CURRENCY[lang];
  const fileInputRef = useRef(null);

  const [activeStep, setActiveStep] = useState("size");
  const [sizeId, setSizeId] = useState("a5");
  const [materialId, setMaterialId] = useState("regular");
  const [colorHex, setColorHex] = useState("#33415c");
  const [pagesId, setPagesId] = useState("dotted");
  const [coverImage, setCoverImage] = useState(null); // instant local preview (blob: URL)
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState(null); // real hosted URL, used in the cart
  const [coverUploading, setCoverUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [label, setLabel] = useState("");
  const [wantsNote, setWantsNote] = useState(false);
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState("");

  const sizeObj = SIZES.find((s) => s.id === sizeId);
  const pagesObj = PAGES.find((p) => p.id === pagesId);
  const rgb = useMemo(() => hexToRgb(colorHex), [colorHex]);

  // Cover type (material) is only offered for A4/A5; A7/A6 skip that step.
  const materialApplies = sizeId === "a5" || sizeId === "a4";
  const materialObj = MATERIALS.find((m) => m.id === materialId);
  const steps = useMemo(
    () => STEPS.filter((s) => s.key !== "material" || materialApplies),
    [materialApplies],
  );

  const basePrice =
    materialApplies && materialObj
      ? materialObj.priceOverride[sizeId]
      : sizeObj.price;

  const unitPrice = useMemo(
    () => basePrice + pagesObj.delta,
    [basePrice, pagesObj],
  );
  const total = unitPrice * quantity;
  const stepIndex = steps.findIndex((s) => s.key === activeStep);

  const goStep = (delta) => {
    const next = steps[stepIndex + delta];
    if (next) setActiveStep(next.key);
  };

  const chooseSize = (id) => {
    setSizeId(id);
    const stillApplies = id === "a5" || id === "a4";
    if (!stillApplies) setMaterialId("regular");
    // If we were on the material step and it just disappeared, move on.
    if (activeStep === "material" && !stillApplies) setActiveStep("cover");
  };

  const setChannel = (channel, value) => {
    const next = { ...rgb, [channel]: Number(value) };
    setColorHex(rgbToHex(next.r, next.g, next.b));
  };

  const handleCoverImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const tooLargeOrInvalid = isAr
      ? "تعذّر رفع الصورة. الرجاء اختيار صورة أقل من 8 ميغابايت، أو أرسلها إلى بريدنا winote03@gmail.com وسنضيفها لطلبك."
      : "Couldn't upload that image. Please choose one under 8MB, or email it to us at winote03@gmail.com and we'll add it to your order.";
    if (!file.type.startsWith("image/")) {
      setImageError(tooLargeOrInvalid);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageError(tooLargeOrInvalid);
      return;
    }
    setImageError("");
    try {
      const { blob, previewUrl } = await compressImageToBlob(file);
      setCoverImage(previewUrl); // shows instantly, no network wait
      setUploadedCoverUrl(null);
      setCoverUploading(true);
      const publicUrl = await uploadCustomImage(blob, { folder: "notebook" });
      setUploadedCoverUrl(publicUrl);
    } catch (err) {
      console.error("NotebookCustomizer: cover upload failed", err);
      setImageError(tooLargeOrInvalid);
    } finally {
      setCoverUploading(false);
    }
  };

  const buildBody = () => ({
    id: `notebook-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: "custom-notebook",
    name_en: `Custom Notebook — ${sizeObj.en}${materialApplies && materialObj ? ` · ${materialObj.en}` : ""} · ${pagesObj.en} pages${title ? ` · "${title}"` : ""}`,
    name_ar: `دفتر مخصص — ${sizeObj.ar}${materialApplies && materialObj ? ` · ${materialObj.ar}` : ""} · ${pagesObj.ar}${title ? ` · «${title}»` : ""}`,
    price: unitPrice,
    image: uploadedCoverUrl || swatchDataUri(colorHex),
    build: {
      size: sizeObj.id,
      coverType: materialApplies && materialObj ? materialObj.id : "regular",
      pageCount: 200,
      colorHex,
      pages: pagesObj.id,
      title,
      subtitle,
      label,
      hasCoverImage: Boolean(uploadedCoverUrl),
      coverImage: uploadedCoverUrl || "",
      note: wantsNote ? note : "",
    },
  });

  const validateBeforeCart = () => {
    if (coverUploading) {
      setImageError(
        isAr
          ? "الصورة لا تزال قيد الرفع، يرجى الانتظار قليلاً."
          : "Your cover image is still uploading — please wait a moment.",
      );
      setActiveStep("cover");
      return false;
    }
    if (coverImage && !uploadedCoverUrl) {
      setImageError(
        isAr
          ? "تعذّر رفع الصورة، حاول مجدداً."
          : "Couldn't upload the image, please try again.",
      );
      setActiveStep("cover");
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!validateBeforeCart()) return;
    addItem(buildBody(), quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    if (!validateBeforeCart()) return;
    addItem(buildBody(), quantity);
    router.push("/checkout");
  };

  return (
    <main className="custom-page nbc-page" dir={isAr ? "rtl" : "ltr"}>
      <div className="custom-page-header">
        <a className="custom-back" href="/customize">
          ← {isAr ? "العودة إلى الاستوديو" : "Back to the studio"}
        </a>
        <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
          {(isAr
            ? "اكتب حكايتك،\nصفحة بعد صفحة."
            : "Write your story,\npage after page."
          )
            .split("\n")
            .map((line, index) => (
              <span key={line}>
                {index > 0 && <br />} {line}
              </span>
            ))}
        </h1>
        <p className="custom-intro">
          {isAr
            ? "اختر الحجم ولون الغلاف ونوع الصفحات الذي يناسب طريقة تفكيرك."
            : "Choose a size, a cover color, and pages that match the way you think."}
        </p>
      </div>

      {/* Step tabs */}
      <div
        className="nbc-tabs"
        role="tablist"
        aria-label={
          isAr ? "خطوات تخصيص الدفتر" : "Notebook customization steps"
        }
      >
        {steps.map((step, i) => (
          <button
            key={step.key}
            type="button"
            role="tab"
            aria-selected={activeStep === step.key}
            className={`nbc-tab ${activeStep === step.key ? "active" : ""} ${i < stepIndex ? "done" : ""}`}
            onClick={() => setActiveStep(step.key)}
          >
            <span className="nbc-tab-dot">{i < stepIndex ? "✓" : i + 1}</span>
            {isAr ? step.ar : step.en}
          </button>
        ))}
      </div>

      <div className="nbc-layout">
        {/* LEFT — option panels */}
        <div className="nbc-panel">
          {activeStep === "size" && (
            <div className="nbc-section">
              <h2>{isAr ? "اختر الحجم" : "Choose a size"}</h2>
              <div className="nbc-option-list">
                {SIZES.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`nbc-option-row ${sizeId === s.id ? "selected" : ""}`}
                    onClick={() => chooseSize(s.id)}
                  >
                    <span className="nbc-option-radio" />
                    <span className="nbc-option-text">
                      <span className="nbc-option-title">
                        {isAr ? s.ar : s.en}
                        {(isAr ? s.tagAr : s.tagEn) && (
                          <em className="nbc-tag">
                            {isAr ? s.tagAr : s.tagEn}
                          </em>
                        )}
                      </span>
                      <span className="nbc-option-meta">
                        {isAr ? s.metaAr : s.metaEn}
                      </span>
                    </span>
                    <span className="nbc-option-price">
                      {s.price.toLocaleString()} {currency}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeStep === "material" && materialApplies && (
            <div className="nbc-section">
              <h2>{isAr ? "اختر نوع الغلاف" : "Choose a cover type"}</h2>
              <p className="nbc-hint">
                {isAr
                  ? "متوفر لمقاسي A4 و A5: غلاف ورق فوتوغرافي أو غلاف كرتوني."
                  : "Available for A4 and A5: a photo-paper cover or a cardboard cover."}
              </p>
              <div className="nbc-option-list">
                {MATERIALS.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    className={`nbc-option-row ${materialId === m.id ? "selected" : ""}`}
                    onClick={() => setMaterialId(m.id)}
                  >
                    <span className="nbc-option-radio" />
                    <span className="nbc-option-text">
                      <span className="nbc-option-title">
                        {isAr ? m.ar : m.en}
                      </span>
                      <span className="nbc-option-meta">
                        {isAr ? m.metaAr : m.metaEn}
                      </span>
                    </span>
                    <span className="nbc-option-price">
                      {m.priceOverride[sizeId].toLocaleString()} {currency}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeStep === "cover" && (
            <div className="nbc-section">
              <h2>{isAr ? "لون الغلاف" : "Cover color"}</h2>
              <p className="nbc-hint">
                {isAr
                  ? "اختر أي لون تريده بدقة كاملة (RGB)."
                  : "Pick any color you want, down to the exact RGB value."}
              </p>

              <div className="nbc-rgb-picker">
                <div
                  className="nbc-rgb-preview"
                  style={{ background: colorHex }}
                >
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    aria-label={isAr ? "منتقي الألوان" : "Color picker"}
                  />
                </div>
                <div className="nbc-rgb-sliders">
                  <div className="nbc-rgb-row">
                    <span className="nbc-rgb-label nbc-rgb-r">R</span>
                    <input
                      type="range"
                      min="0"
                      max="255"
                      value={rgb.r}
                      onChange={(e) => setChannel("r", e.target.value)}
                    />
                    <span className="nbc-rgb-value">{rgb.r}</span>
                  </div>
                  <div className="nbc-rgb-row">
                    <span className="nbc-rgb-label nbc-rgb-g">G</span>
                    <input
                      type="range"
                      min="0"
                      max="255"
                      value={rgb.g}
                      onChange={(e) => setChannel("g", e.target.value)}
                    />
                    <span className="nbc-rgb-value">{rgb.g}</span>
                  </div>
                  <div className="nbc-rgb-row">
                    <span className="nbc-rgb-label nbc-rgb-b">B</span>
                    <input
                      type="range"
                      min="0"
                      max="255"
                      value={rgb.b}
                      onChange={(e) => setChannel("b", e.target.value)}
                    />
                    <span className="nbc-rgb-value">{rgb.b}</span>
                  </div>
                  <div className="nbc-hex-row">
                    <span>{isAr ? "الكود" : "Hex"}</span>
                    <input
                      type="text"
                      value={colorHex}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^#[0-9a-fA-F]{0,6}$/.test(v)) setColorHex(v);
                      }}
                      maxLength={7}
                    />
                  </div>
                </div>
              </div>

              <div className="nbc-preset-row">
                {PRESETS.map((hex) => (
                  <button
                    type="button"
                    key={hex}
                    className={`nbc-preset-swatch ${colorHex.toLowerCase() === hex ? "selected" : ""}`}
                    style={{ background: hex }}
                    onClick={() => setColorHex(hex)}
                    aria-label={hex}
                  />
                ))}
              </div>

              <h2 style={{ marginTop: "2rem" }}>
                {isAr ? "صورة الغلاف (اختياري)" : "Cover artwork (optional)"}
              </h2>
              <p className="nbc-hint">
                {isAr
                  ? "ارفع صورتك لطباعتها على كامل الغلاف."
                  : "Upload your own image to print edge-to-edge on the cover."}
              </p>
              <div className="nbc-upload-row">
                <button
                  type="button"
                  className="nbc-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {coverImage
                    ? isAr
                      ? "استبدال الصورة"
                      : "Replace image"
                    : isAr
                      ? "رفع صورة"
                      : "Upload image"}
                </button>
                {coverImage && (
                  <button
                    type="button"
                    className="nbc-upload-remove"
                    onClick={() => {
                      setCoverImage(null);
                      setUploadedCoverUrl(null);
                    }}
                  >
                    {isAr ? "إزالة" : "Remove"}
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverImage}
                  style={{ display: "none" }}
                />
              </div>
              {coverUploading && (
                <p className="nbc-hint">
                  {isAr ? "جارٍ رفع الصورة..." : "Uploading image…"}
                </p>
              )}
              {imageError && <p className="nbc-error">{imageError}</p>}
            </div>
          )}

          {activeStep === "pages" && (
            <div className="nbc-section">
              <h2>{isAr ? "نوع الصفحات" : "Pages"}</h2>
              <p className="nbc-hint">
                {isAr
                  ? "اختر الإيقاع الذي يناسب طريقة تفكيرك."
                  : "Choose the rhythm that matches how you think."}
              </p>
              <div className="nbc-page-grid">
                {PAGES.map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    className={`nbc-page-card ${pagesId === p.id ? "selected" : ""}`}
                    onClick={() => setPagesId(p.id)}
                  >
                    <PagePatternIcon id={p.id} />
                    <span className="nbc-page-card-title">
                      {isAr ? p.ar : p.en}
                    </span>
                    <span className="nbc-page-card-meta">
                      {isAr ? p.metaAr : p.metaEn}
                    </span>
                    <span className="nbc-page-card-price">
                      {p.delta > 0
                        ? `+${p.delta.toLocaleString()} ${currency}`
                        : isAr
                          ? "مُدرج"
                          : "Included"}
                    </span>
                  </button>
                ))}
              </div>
              <p className="nbc-footnote">
                {isAr
                  ? "كل صفحات وينوت متوافقة مع أقلام الحبر وتُفتح بشكل مسطح من الصفحة الأولى."
                  : "Every Winote page is fountain-pen friendly and lays flat from the first page."}
              </p>
            </div>
          )}

          {activeStep === "personalize" && (
            <div className="nbc-section">
              <h2>{isAr ? "خصص الغلاف" : "Personalize the cover"}</h2>
              <label className="nbc-field">
                <span>{isAr ? "العنوان" : "Title"}</span>
                <input
                  type="text"
                  value={title}
                  maxLength={28}
                  placeholder={isAr ? "مثال: أشياء صغيرة" : "e.g. Small things"}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="nbc-field">
                <span>
                  {isAr ? "عنوان فرعي (اختياري)" : "Subtitle (optional)"}
                </span>
                <input
                  type="text"
                  value={subtitle}
                  maxLength={36}
                  placeholder={
                    isAr
                      ? "مثال: أفكار تستحق الحفظ"
                      : "e.g. Ideas worth keeping"
                  }
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </label>
              <label className="nbc-field">
                <span>
                  {isAr ? "تسمية سفلية (اختياري)" : "Bottom label (optional)"}
                </span>
                <input
                  type="text"
                  value={label}
                  maxLength={20}
                  placeholder="WINOTE · 2026"
                  onChange={(e) => setLabel(e.target.value)}
                />
              </label>

              <label className="nbc-checkbox-row">
                <input
                  type="checkbox"
                  checked={wantsNote}
                  onChange={(e) => setWantsNote(e.target.checked)}
                />
                <span>
                  {isAr
                    ? "أضف ملاحظة إهداء في الصفحة الأولى"
                    : "Add a dedication note on the first page"}
                </span>
              </label>
              {wantsNote && (
                <textarea
                  className="nbc-note"
                  rows={3}
                  maxLength={200}
                  value={note}
                  placeholder={
                    isAr ? "اكتب ملاحظتك هنا..." : "Write your note here..."
                  }
                  onChange={(e) => setNote(e.target.value)}
                />
              )}
            </div>
          )}

          {/* Step navigation */}
          <div className="nbc-step-nav">
            <button
              type="button"
              onClick={() => goStep(-1)}
              disabled={stepIndex === 0}
              className="nbc-step-back"
            >
              {isAr ? "→ رجوع" : "← Back"}
            </button>
            {stepIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => goStep(1)}
                className="nbc-step-next"
              >
                {isAr ? "الخطوة التالية ←" : "Next step →"}
              </button>
            ) : null}
          </div>
        </div>

        {/* RIGHT — live mockup + build summary */}
        <div className="nbc-summary">
          <NotebookMockup
            sizeId={sizeId}
            colorHex={colorHex}
            pages={pagesId}
            title={title}
            subtitle={subtitle}
            label={label}
            coverImage={coverImage}
            titlePlaceholder={isAr ? "عنوانك هنا" : "Your title here"}
          />

          <div className="nbc-build-card">
            <div className="custom-build-heading">
              <span>{isAr ? "ملخص طلبك" : "Your build"}</span>
              <span>{isAr ? "دفتر مخصص" : "Custom Notebook"}</span>
            </div>
            <div className="nbc-build-row">
              <span>{isAr ? "الحجم" : "size"}</span>
              <strong>{isAr ? sizeObj.ar : sizeObj.en}</strong>
            </div>
            {materialApplies && materialObj && (
              <div className="nbc-build-row">
                <span>{isAr ? "نوع الغلاف" : "Cover type"}</span>
                <strong>{isAr ? materialObj.ar : materialObj.en}</strong>
              </div>
            )}
            <div className="nbc-build-row">
              <span>{isAr ? "اللون" : "Color"}</span>
              <strong className="nbc-build-color">
                <span
                  className="nbc-build-swatch"
                  style={{ background: colorHex }}
                />
                {colorHex.toUpperCase()}
              </strong>
            </div>
            <div className="nbc-build-row">
              <span>{isAr ? "الداخل" : "Inside"}</span>
              <strong>{isAr ? pagesObj.ar : pagesObj.en}</strong>
            </div>

            <div className="nbc-qty-row">
              <span>{isAr ? "الكمية" : "Quantity"}</span>
              <div className="nbc-qty-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)}>
                  +
                </button>
              </div>
            </div>

            <div className="nbc-total-row">
              <span>{isAr ? "الإجمالي" : "Total"}</span>
              <strong>
                {total.toLocaleString()} {currency}
              </strong>
            </div>

            <button
              type="button"
              className="nbc-add-btn"
              onClick={handleAddToCart}
            >
              {added
                ? isAr
                  ? "أضيف ✓"
                  : "Added to cart ✓"
                : isAr
                  ? "أضف إلى السلة"
                  : "Add to Cart"}
            </button>
            <button
              type="button"
              className="nbc-buy-btn"
              onClick={handleBuyNow}
            >
              {isAr ? "اشتر الآن" : "Buy Now"}
            </button>
            <p className="nbc-ship-note">
              {isAr
                ? "يتم تجهيز الطلبات خلال 24 ساعة إلى 3 أيام عمل"
                : "Orders are prepared within 24 hours to 3 business days"}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
