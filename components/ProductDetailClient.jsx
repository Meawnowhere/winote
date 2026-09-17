"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { nearestColorName } from "@/lib/colorNames";

// product: { id, name_en, name_ar, description_en, description_ar, price, stock, category_name_en, category_name_ar, swatches: [hex,...], images: [url,...] }
// suggestion: { type: 'bundle', bundle: {...} } | { type: 'fallback', products: [...] } | null
export default function ProductDetailClient({ product, suggestion }) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const router = useRouter();
  const isAr = lang === "ar";
  const headingFont = isAr ? "var(--font-arabic-heading)" : "var(--font-heading)";
  const bodyFont = isAr ? "var(--font-arabic-body)" : "var(--font-body)";
  const uiFont = isAr ? "var(--font-arabic)" : "var(--font-menu)";
  const productImages = product.images?.length
    ? product.images
    : ["/images/p4.jpg"];
  const swatches = Array.isArray(product.swatches) ? product.swatches : [];
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [added, setAdded] = useState(false);
  const [suggestionAdded, setSuggestionAdded] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [zoomLevel, setZoomLevel] = useState(2);

  const updateZoomPos = (clientX, clientY, rect) => {
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const handleZoomMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    updateZoomPos(e.clientX, e.clientY, rect);
  };

  const handleZoomTouchMove = (e) => {
    if (!e.touches?.[0]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateZoomPos(e.touches[0].clientX, e.touches[0].clientY, rect);
  };
  const selectedColorName = selectedColor
    ? nearestColorName(selectedColor)
    : null;

  const colorSuffix = selectedColorName
    ? isAr
      ? ` — اللون ${selectedColorName.ar}`
      : ` — Color ${selectedColorName.en}`
    : "";

  // Include the chosen color in the cart line's id. Without this, picking
  // one color then coming back and picking a different one collapsed into
  // the same cart row (same product id), so the quantity went up but the
  // color shown/shipped stayed whatever was picked first — the customer's
  // actual choice silently disappeared. Each color now gets its own line.
  const variantId = selectedColorName
    ? `${product.id}-${selectedColorName.en.toLowerCase().replace(/\s+/g, "-")}`
    : product.id;

  const buildCartEntry = () => ({
    id: variantId,
    type: "product",
    name_en: `${product.name_en}${selectedColorName ? ` — Color ${selectedColorName.en}` : ""}`,
    name_ar: `${product.name_ar}${selectedColorName ? ` — اللون ${selectedColorName.ar}` : ""}`,
    price: Number(product.price),
    image: productImages[0],
  });

  const handleAddToCart = () => {
    addItem(buildCartEntry(), quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    addItem(buildCartEntry(), quantity);
    router.push("/checkout");
  };

  const handleAddSuggestedProduct = (p) => {
    addItem({
      id: p.id,
      type: "product",
      name_en: p.name_en,
      name_ar: p.name_ar,
      price: Number(p.price),
      image: p.image,
    });
    setSuggestionAdded(p.id);
    setTimeout(() => setSuggestionAdded(null), 2000);
  };

  const handleAddSuggestedBundle = (bundle) => {
    addItem({
      id: bundle.id,
      type: "bundle",
      name_en: bundle.name_en,
      name_ar: bundle.name_ar,
      price: Number(bundle.price),
      image: bundle.image_url || productImages[0],
    });
    setSuggestionAdded(bundle.id);
    setTimeout(() => setSuggestionAdded(null), 2000);
  };

  return (
    <main dir={isAr ? "rtl" : "ltr"} style={{ overflowX: "hidden" }}>
      {/* Breadcrumb */}
      <div
        style={{
          padding: "0.875rem 3rem",
          fontSize: "0.75rem",
          fontFamily: uiFont,
          color: "var(--muted)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          alignItems: "center",
        }}
        className="pdp-breadcrumb"
      >
        <Link
          href="/"
          style={{ color: "var(--muted)", textDecoration: "none" }}
        >
          {isAr ? "الرئيسية" : "Home"}
        </Link>
        <span>›</span>
        <Link
          href="/shop"
          style={{ color: "var(--muted)", textDecoration: "none" }}
        >
          {isAr ? "المتجر" : "Shop"}
        </Link>
        <span>›</span>
        <span
          style={{
            color: "var(--fg)",
            minWidth: 0,
            overflowWrap: "break-word",
            wordBreak: "break-word",
          }}
        >
          {isAr ? product.name_ar : product.name_en}
        </span>
      </div>

      {/* Main Product Layout */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          minHeight: "80vh",
        }}
        className="product-layout"
      >
        {/* LEFT — Image Gallery */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            padding: "2rem 2rem 2rem 3rem",
            borderRight: "1px solid var(--border)",
            minWidth: 0,
          }}
          className="gallery-layout"
        >
          {/* Thumbnails Column */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            {productImages.map((image, i) => (
              <div
                key={image + i}
                onClick={() => setSelectedImage(i)}
                style={{
                  width: "72px",
                  height: "72px",
                  position: "relative",
                  background: "var(--bg)",
                  border:
                    selectedImage === i
                      ? "2px solid var(--primary)"
                      : "2px solid var(--border)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  unoptimized
                  sizes="72px"
                  style={{ objectFit: "cover" }}
                />
              </div>
            ))}
          </div>

          {/* Main Image */}
          <div
            className="pdp-zoom-frame"
            style={{
              flex: 1,
              minWidth: 0,
              position: "relative",
              background: "var(--bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "500px",
              overflow: "hidden",
              cursor: "zoom-in",
            }}
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleZoomMove}
            onTouchStart={(e) => {
              setIsZooming((z) => !z);
              handleZoomTouchMove(e);
            }}
            onTouchMove={handleZoomTouchMove}
          >
            <Image
              src={productImages[selectedImage]}
              alt={isAr ? product.name_ar : product.name_en}
              fill
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: "contain" }}
            />

            {isZooming && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url(${productImages[selectedImage]})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${zoomLevel * 100}%`,
                  backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Zoom in / out controls */}
            <div
              className="pdp-zoom-controls"
              style={{
                position: "absolute",
                bottom: "0.75rem",
                insetInlineEnd: "0.75rem",
                display: "flex",
                gap: "0.4rem",
                zIndex: 2,
              }}
            >
              <button
                type="button"
                aria-label={isAr ? "تصغير" : "Zoom out"}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomLevel((z) => Math.max(1.5, +(z - 0.5).toFixed(1)));
                }}
                style={{
                  width: "32px",
                  height: "32px",
                  border: "1px solid var(--border)",
                  background: "var(--surface, #fff)",
                  color: "var(--fg)",
                  cursor: "pointer",
                  fontSize: "1rem",
                  lineHeight: 1,
                }}
              >
                −
              </button>
              <button
                type="button"
                aria-label={isAr ? "تكبير" : "Zoom in"}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomLevel((z) => Math.min(4, +(z + 0.5).toFixed(1)));
                }}
                style={{
                  width: "32px",
                  height: "32px",
                  border: "1px solid var(--border)",
                  background: "var(--surface, #fff)",
                  color: "var(--fg)",
                  cursor: "pointer",
                  fontSize: "1rem",
                  lineHeight: 1,
                }}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT — Product Info */}
        <div
          style={{
            padding: "3rem",
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          {/* Category tag */}
          {(product.category_name_en || product.category_name_ar) && (
            <span
              style={{
                fontFamily: uiFont,
                fontSize: "0.7rem",
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: "var(--primary)",
                marginBottom: "0.75rem",
                display: "block",
                overflowWrap: "break-word",
              }}
            >
              {isAr ? product.category_name_ar : product.category_name_en}
            </span>
          )}

          {/* Product Name */}
          <h1
            style={{
              fontFamily: headingFont,
              fontSize: "clamp(1.5rem, 4vw, 1.875rem)",
              fontWeight: "700",
              color: "var(--fg)",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              marginBottom: "0.5rem",
              overflowWrap: "break-word",
              wordBreak: "break-word",
            }}
          >
            {isAr ? product.name_ar : product.name_en}
          </h1>

          <p
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{
              fontSize: "1rem",
              color: "var(--muted)",
              marginBottom: "1.5rem",
              direction: isAr ? "ltr" : "rtl",
              overflowWrap: "break-word",
              wordBreak: "break-word",
            }}
          >
            {isAr ? product.name_en : product.name_ar}
          </p>

          {/* Price */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "0.75rem",
              marginBottom: "1rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: uiFont,
                fontSize: "1.5rem",
                fontWeight: "700",
                color: "var(--fg)",
              }}
            >
              {Number(product.price).toLocaleString()} {isAr ? "دج" : "DA"}
            </span>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              marginBottom: "2rem",
            }}
          />

          {/* Color Selector */}
          {swatches.length > 0 && (
            <div style={{ marginBottom: "1.25rem" }}>
              <p
                style={{
                  fontFamily: uiFont,
                  fontSize: "0.72rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--muted)",
                  marginBottom: "0.75rem",
                  fontWeight: "500",
                }}
              >
                {isAr ? "اللون" : "Color"}
                {selectedColorName ? (
                  <span style={{ color: "var(--fg)", textTransform: "none", letterSpacing: 0 }}>
                    {" "}
                    · {isAr ? selectedColorName.ar : selectedColorName.en}
                  </span>
                ) : null}
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.6rem",
                }}
              >
                {swatches.map((hex, i) => {
                  const name = nearestColorName(hex);
                  return (
                    <button
                      key={hex + i}
                      type="button"
                      onClick={() => setSelectedColor(hex)}
                      aria-label={
                        isAr ? `اختر اللون ${name.ar}` : `Choose color ${name.en}`
                      }
                      aria-pressed={selectedColor === hex}
                      style={{
                        width: "2rem",
                        height: "2rem",
                        borderRadius: "50%",
                        background: hex,
                        cursor: "pointer",
                        boxSizing: "border-box",
                        border: `1.5px solid ${hex}`,
                        outline:
                          selectedColor === hex
                            ? "1.5px solid var(--fg)"
                            : "1.5px solid transparent",
                        outlineOffset: "2px",
                        transition: "outline-color 0.15s ease",
                        flexShrink: 0,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div style={{ marginBottom: "1.25rem" }}>
            <p
              style={{
                fontFamily: uiFont,
                fontSize: "0.72rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: "0.75rem",
                fontWeight: "500",
              }}
            >
              {isAr ? "الكمية" : "Quantity"}
            </p>
            <div
              style={{
                display: "inline-flex",
                border: "1px solid var(--border)",
              }}
            >
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{
                  width: "48px",
                  height: "48px",
                  background: "none",
                  border: "none",
                  fontSize: "1.25rem",
                  cursor: "pointer",
                  color: "var(--fg)",
                }}
              >
                −
              </button>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderLeft: "1px solid var(--border)",
                  borderRight: "1px solid var(--border)",
                  fontFamily: uiFont,
                  fontSize: "0.95rem",
                  fontWeight: "600",
                }}
              >
                {quantity}
              </div>
              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock || 99, quantity + 1))
                }
                style={{
                  width: "48px",
                  height: "48px",
                  background: "none",
                  border: "none",
                  fontSize: "1.25rem",
                  cursor: "pointer",
                  color: "var(--fg)",
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            style={{
              width: "100%",
              padding: "1rem 2rem",
              background: added ? "var(--primary)" : "var(--fg)",
              color: "#fff",
              border: "none",
              fontFamily: uiFont,
              fontSize: "0.8rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: "600",
              cursor: product.stock === 0 ? "not-allowed" : "pointer",
              marginBottom: "0.875rem",
              transition: "background 0.3s",
              boxSizing: "border-box",
            }}
          >
            {added
              ? isAr
                ? "✓ تمت الإضافة إلى السلة"
                : "✓  Added to Cart"
              : isAr
                ? "أضف إلى السلة"
                : "Add to Cart"}
          </button>

          {/* Buy Now */}
          <button
            onClick={handleBuyNow}
            disabled={product.stock === 0}
            style={{
              display: "block",
              width: "100%",
              padding: "1rem 2rem",
              background: "transparent",
              color: "var(--fg)",
              border: "1px solid var(--border)",
              fontFamily: uiFont,
              fontSize: "0.8rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: "500",
              textAlign: "center",
              marginBottom: "2rem",
              boxSizing: "border-box",
              cursor: product.stock === 0 ? "not-allowed" : "pointer",
            }}
          >
            {isAr ? "اشترِ الآن" : "Buy Now"}
          </button>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              marginBottom: "1.5rem",
            }}
          />

          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: "0",
              borderBottom: "1px solid var(--border)",
              marginBottom: "1.5rem",
              flexWrap: "wrap",
            }}
          >
            {[
              { key: "description", label: isAr ? "الوصف" : "Description" },
              { key: "details", label: isAr ? "التفاصيل" : "Details" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "0.75rem 1.25rem",
                  background: "none",
                  border: "none",
                  fontFamily: uiFont,
                  fontSize: "0.75rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  color: activeTab === tab.key ? "var(--fg)" : "var(--muted)",
                  borderBottom:
                    activeTab === tab.key
                      ? "2px solid var(--fg)"
                      : "2px solid transparent",
                  fontWeight: activeTab === tab.key ? "600" : "400",
                  marginBottom: "-1px",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "description" && (
            <p
              className={isAr ? "font-arabic-body" : "font-body"}
              style={{
                fontSize: "0.95rem",
                color: "var(--muted)",
                lineHeight: 1.85,
                overflowWrap: "anywhere",
                wordBreak: "break-word",
                maxWidth: "100%",
                whiteSpace: "pre-line",
              }}
            >
              {isAr ? product.description_ar : product.description_en}
            </p>
          )}

          {activeTab === "details" && (
            <div>
              {[
                {
                  label: isAr ? "التصنيف" : "Category",
                  value: isAr
                    ? product.category_name_ar
                    : product.category_name_en || "—",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    padding: "0.75rem 0",
                    borderBottom: "1px solid var(--border)",
                    fontFamily: uiFont,
                    fontSize: "0.875rem",
                    gap: "0.5rem",
                  }}
                >
                  <span
                    style={{
                      minWidth: "120px",
                      color: "var(--fg)",
                      fontWeight: "500",
                    }}
                  >
                    {row.label}
                  </span>
                  <span
                    style={{
                      color: "var(--muted)",
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                      minWidth: 0,
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Suggestion section: bundle upsell, or "complete your setup" fallback */}
      {suggestion && suggestion.type === "bundle" && (
        <section
          style={{ padding: "4rem 3rem", borderTop: "1px solid var(--border)" }}
          className="pdp-suggestion"
        >
          <p
            style={{
              fontFamily: uiFont,
              fontSize: "0.7rem",
              letterSpacing: "0.3em",
              color: "var(--muted)",
              textTransform: "uppercase",
              marginBottom: "0.5rem",
            }}
          >
            {isAr ? "أكمل المجموعة" : "Complete the set"}
          </p>
          <Link
            href={`/bundles/${suggestion.bundle.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <h2
              style={{
                fontFamily: headingFont,
                fontSize: "1.25rem",
                fontWeight: "400",
                color: "var(--fg)",
                marginBottom: "1.25rem",
                overflowWrap: "break-word",
              }}
            >
              {isAr ? suggestion.bundle.name_ar : suggestion.bundle.name_en}
            </h2>
          </Link>
          <p
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{
              fontSize: "0.9rem",
              color: "var(--muted)",
              marginBottom: "1.5rem",
              maxWidth: "560px",
              overflowWrap: "break-word",
              wordBreak: "break-word",
              whiteSpace: "pre-line",
            }}
          >
            {isAr
              ? suggestion.bundle.description_ar
              : suggestion.bundle.description_en}
          </p>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
              flexWrap: "wrap",
            }}
          >
            <strong style={{ fontFamily: uiFont, fontSize: "1.25rem", color: "var(--fg)" }}>
              {Number(suggestion.bundle.price).toLocaleString()}{" "}
              {isAr ? "دج" : "DA"}
            </strong>
            <button
              onClick={() => handleAddSuggestedBundle(suggestion.bundle)}
              style={{
                padding: "0.9rem 2rem",
                background:
                  suggestionAdded === suggestion.bundle.id
                    ? "var(--primary)"
                    : "var(--fg)",
                color: "#fff",
                border: "none",
                fontFamily: uiFont,
                fontSize: "0.78rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              {suggestionAdded === suggestion.bundle.id
                ? isAr
                  ? "تمت الإضافة ✓"
                  : "Added ✓"
                : isAr
                  ? "أضف الحزمة إلى السلة"
                  : "Add bundle to cart"}
            </button>
          </div>
        </section>
      )}

      {suggestion &&
        suggestion.type === "fallback" &&
        suggestion.products.length > 0 && (
          <section
            style={{
              padding: "4rem 3rem",
              borderTop: "1px solid var(--border)",
            }}
            className="pdp-suggestion"
          >
            <p
              style={{
                fontFamily: uiFont,
                fontSize: "0.7rem",
                letterSpacing: "0.3em",
                color: "var(--muted)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              {isAr ? "قد يعجبك أيضاً" : "You May Also Like"}
            </p>
            <h2
              style={{
                fontFamily: headingFont,
                fontSize: "1.25rem",
                fontWeight: "400",
                color: "var(--fg)",
                marginBottom: "2.5rem",
              }}
            >
              {isAr
                ? "أكمل مجموعتك بهذه القطع"
                : "Complete your setup with these"}
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: "1.5rem",
              }}
              className="related-grid"
            >
              {suggestion.products.map((p) => (
                <div key={p.id} style={{ minWidth: 0 }}>
                  <Link
                    href={`/product/${p.id}`}
                    style={{ textDecoration: "none", color: "var(--fg)" }}
                  >
                    <div
                      style={{
                        background: "var(--bg)",
                        aspectRatio: "3/4",
                        position: "relative",
                        marginBottom: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {p.image ? (
                        <Image
                          src={p.image}
                          alt={p.name_en}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 45vw, 22vw"
                          style={{ objectFit: "cover" }}
                        />
                      ) : null}
                    </div>
                    <p
                      className={isAr ? "font-arabic-body" : "font-body"}
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: "500",
                        marginBottom: "0.3rem",
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                      }}
                    >
                      {isAr ? p.name_ar : p.name_en}
                    </p>
                    <p
                      style={{
                        fontFamily: uiFont,
                        fontSize: "0.875rem",
                        color: "var(--primary)",
                        fontWeight: "600",
                      }}
                    >
                      {Number(p.price).toLocaleString()} {isAr ? "دج" : "DA"}
                    </p>
                  </Link>
                  <button
                    onClick={() => handleAddSuggestedProduct(p)}
                    style={{
                      marginTop: "0.6rem",
                      width: "100%",
                      padding: "0.6rem",
                      background: "none",
                      border: "1px solid var(--border)",
                      fontFamily: uiFont,
                      fontSize: "0.7rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                      color: "var(--fg)",
                    }}
                  >
                    {suggestionAdded === p.id
                      ? isAr
                        ? "أضيف ✓"
                        : "Added ✓"
                      : isAr
                        ? "أضف إلى السلة"
                        : "Add to Cart"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

      <style>{`
        .product-layout, .gallery-layout, .product-layout > div, .pdp-suggestion, .pdp-suggestion * {
          box-sizing: border-box;
        }
        @media (max-width: 768px) {
          .product-layout { grid-template-columns: minmax(0, 1fr) !important; }
          .gallery-layout { padding: 1.25rem !important; flex-direction: column !important; border-right: 0 !important; border-bottom: 1px solid var(--border); }
          .gallery-layout > div:last-child { min-height: min(76vw, 520px) !important; }
          .gallery-layout > div:first-child { flex-direction: row !important; overflow-x: auto; -webkit-overflow-scrolling: touch; }
          .gallery-layout > div:first-child > div { width: 58px !important; height: 72px !important; }
          .product-layout > div:last-child { padding: 2rem 1.25rem 3rem !important; }
          .related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .pdp-suggestion { padding: 2.5rem 1.25rem !important; }
          .pdp-breadcrumb { padding: 0.875rem 1.25rem !important; }
        }
        @media (max-width: 480px) {
          .product-layout > div:last-child { padding: 1.5rem 1rem 2.5rem !important; }
          .gallery-layout { padding: 1rem !important; }
          .related-grid { grid-template-columns: 1fr !important; }
          .pdp-suggestion { padding: 2rem 1rem !important; }
          .pdp-breadcrumb { padding: 0.75rem 1rem !important; font-size: 0.68rem !important; }
        }
      `}</style>
    </main>
  );
}
