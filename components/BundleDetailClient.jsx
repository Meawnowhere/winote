"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { nearestColorName } from "@/lib/colorNames";

// bundle: { id, name_en, name_ar, description_en, description_ar, price, images: [url,...], swatches: [hex,...] }
// products: [{ id, name_en, name_ar, price, image }] — the exact picks from
// the admin's "Products in this bundle" list, shown here as "Take this too".
export default function BundleDetailClient({ bundle, products }) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const isAr = lang === "ar";
  const uiFont = isAr ? "var(--font-arabic)" : "var(--font-menu)";
  const headingFont = isAr ? "var(--font-arabic-heading)" : "var(--font-heading)";
  const bodyFont = isAr ? "var(--font-arabic-body)" : "var(--font-body)";

  const swatches = Array.isArray(bundle.swatches) ? bundle.swatches : [];
  const [selectedColor, setSelectedColor] = useState(null);
  const selectedColorName = selectedColor ? nearestColorName(selectedColor) : null;

  const images = bundle.images?.length ? bundle.images : ["/images/p2.jpg"];
  const [selectedImage, setSelectedImage] = useState(0);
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
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [added, setAdded] = useState(false);
  const [itemAdded, setItemAdded] = useState(null);
  const router = useRouter();

  // Include the chosen color in the cart line's id, same as products —
  // otherwise picking one color then coming back and picking a different
  // one would collapse into the same cart row and the customer's actual
  // choice would silently disappear.
  const variantId = selectedColorName
    ? `${bundle.id}-${selectedColorName.en.toLowerCase().replace(/\s+/g, "-")}`
    : bundle.id;

  const buildCartEntry = () => ({
    id: variantId,
    type: "bundle",
    name_en: `${bundle.name_en}${selectedColorName ? ` — Color ${selectedColorName.en}` : ""}`,
    name_ar: `${bundle.name_ar}${selectedColorName ? ` — اللون ${selectedColorName.ar}` : ""}`,
    price: Number(bundle.price),
    image: images[0],
  });

  const handleAddBundle = () => {
    addItem(buildCartEntry(), quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    addItem(buildCartEntry(), quantity);
    router.push("/checkout");
  };

  const handleAddProduct = (p) => {
    addItem({
      id: p.id,
      type: "product",
      name_en: p.name_en,
      name_ar: p.name_ar,
      price: Number(p.price),
      image: p.image,
    });
    setItemAdded(p.id);
    setTimeout(() => setItemAdded(null), 2000);
  };

  return (
    <main dir={isAr ? "rtl" : "ltr"} style={{ overflowX: "hidden" }}>
      <div
        style={{
          padding: "0.875rem 3rem",
          fontSize: "0.75rem",
          fontFamily: uiFont,
          color: "var(--muted)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
        }}
        className="pdp-breadcrumb"
      >
        <Link href="/" style={{ color: "var(--muted)", textDecoration: "none" }}>
          {isAr ? "الرئيسية" : "Home"}
        </Link>
        <span>›</span>
        <Link href="/bundles" style={{ color: "var(--muted)", textDecoration: "none" }}>
          {isAr ? "الحزم" : "Bundles"}
        </Link>
        <span>›</span>
        <span style={{ color: "var(--fg)" }}>
          {isAr ? bundle.name_ar : bundle.name_en}
        </span>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr" }}
        className="product-layout bundle-layout"
      >
        {/* Gallery */}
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
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {images.map((image, i) => (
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
              src={images[selectedImage]}
              alt={isAr ? bundle.name_ar : bundle.name_en}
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
                  backgroundImage: `url(${images[selectedImage]})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${zoomLevel * 100}%`,
                  backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Zoom in / out controls */}
            <div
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

        {/* Info */}
        <div style={{ padding: "3rem", display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span
            style={{
              fontFamily: uiFont,
              fontSize: "0.7rem",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "var(--primary)",
              marginBottom: "0.75rem",
            }}
          >
            {isAr ? "حزمة" : "Bundle"}
          </span>

          <h1
            style={{
              fontFamily: headingFont,
              fontSize: "clamp(1.5rem, 4vw, 1.875rem)",
              fontWeight: 700,
              color: "var(--fg)",
              lineHeight: 1.2,
              marginBottom: "0.75rem",
              overflowWrap: "break-word",
            }}
          >
            {isAr ? bundle.name_ar : bundle.name_en}
          </h1>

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
              {Number(bundle.price).toLocaleString()} {isAr ? "دج" : "DA"}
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
                onClick={() => setQuantity(quantity + 1)}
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
            onClick={handleAddBundle}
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
              cursor: "pointer",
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
                ? "أضف الحزمة إلى السلة"
                : "Add to Cart"}
          </button>

          {/* Buy Now */}
          <button
            onClick={handleBuyNow}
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
              cursor: "pointer",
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
              {(isAr ? bundle.description_ar : bundle.description_en) ||
                (isAr
                  ? "لا يوجد وصف لهذه الحزمة."
                  : "No description available for this bundle.")}
            </p>
          )}

          {activeTab === "details" && (
            <div>
              {[
                {
                  label: isAr ? "المحتويات" : "Contents",
                  value:
                    products
                      .map((p) => (isAr ? p.name_ar : p.name_en))
                      .filter(Boolean)
                      .join(", ") || "—",
                },
                {
                  label: isAr ? "عدد القطع" : "Items",
                  value: String(products.length),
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
      </div>

      {/* Take this too — the exact products picked in "Products in this bundle" */}
      {products.length > 0 && (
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
            {isAr ? "خذ هذا أيضاً" : "Take this too"}
          </p>
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: "1.25rem",
              fontWeight: 400,
              color: "var(--fg)",
              marginBottom: "2.5rem",
            }}
          >
            {isAr ? "منتجات مشابهة لهذا المنتج" : "Similar products"}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "1.5rem",
            }}
            className="related-grid"
          >
            {products.map((p) => (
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
                      fontWeight: 500,
                      marginBottom: "0.3rem",
                      overflowWrap: "break-word",
                    }}
                  >
                    {isAr ? p.name_ar : p.name_en}
                  </p>
                  <p
                    style={{
                      fontFamily: uiFont,
                      fontSize: "0.875rem",
                      color: "var(--primary)",
                      fontWeight: 600,
                    }}
                  >
                    {Number(p.price).toLocaleString()} {isAr ? "دج" : "DA"}
                  </p>
                </Link>
                <button
                  onClick={() => handleAddProduct(p)}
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
                  {itemAdded === p.id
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
        .bundle-layout, .gallery-layout, .pdp-suggestion, .pdp-suggestion * {
          box-sizing: border-box;
        }
        @media (max-width: 768px) {
          .bundle-layout { grid-template-columns: minmax(0, 1fr) !important; }
          .gallery-layout { padding: 1.25rem !important; flex-direction: column !important; border-right: 0 !important; border-bottom: 1px solid var(--border); }
          .gallery-layout > div:last-child { min-height: min(76vw, 520px) !important; }
          .gallery-layout > div:first-child { flex-direction: row !important; overflow-x: auto; -webkit-overflow-scrolling: touch; }
          .gallery-layout > div:first-child > div { width: 58px !important; height: 72px !important; }
          .bundle-layout > div:last-child { padding: 2rem 1.25rem 3rem !important; }
          .related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .pdp-suggestion { padding: 2.5rem 1.25rem !important; }
          .pdp-breadcrumb { padding: 0.875rem 1.25rem !important; }
        }
        @media (max-width: 480px) {
          .bundle-layout > div:last-child { padding: 1.5rem 1rem 2.5rem !important; }
          .gallery-layout { padding: 1rem !important; }
          .related-grid { grid-template-columns: 1fr !important; }
          .pdp-suggestion { padding: 2rem 1rem !important; }
          .pdp-breadcrumb { padding: 0.75rem 1rem !important; font-size: 0.68rem !important; }
        }
      `}</style>
    </main>
  );
}
