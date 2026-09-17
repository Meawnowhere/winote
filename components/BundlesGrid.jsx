"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

export default function BundlesGrid({ bundles }) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const isAr = lang === "ar";
  const [added, setAdded] = useState(null);

  const coverFor = (bundle) => {
    const bundleImages = (bundle.bundle_images || [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const firstProductImage =
      bundle.bundle_items?.[0]?.products?.product_images?.[0]?.url;
    return bundleImages[0]?.url || bundle.image_url || firstProductImage || null;
  };

  // Second photo shown on hover, same behaviour as product cards. Falls
  // back to the first bundled product's photo when the bundle itself only
  // has one uploaded image, so a hover still shows something different.
  const hoverImageFor = (bundle) => {
    const bundleImages = (bundle.bundle_images || [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    if (bundleImages[1]?.url) return bundleImages[1].url;
    const cover = coverFor(bundle);
    const firstProductImage =
      bundle.bundle_items?.[0]?.products?.product_images?.[0]?.url;
    if (firstProductImage && firstProductImage !== cover) return firstProductImage;
    return null;
  };

  const handleAdd = (e, bundle) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: bundle.id,
      type: "bundle",
      name_en: bundle.name_en,
      name_ar: bundle.name_ar,
      price: Number(bundle.price),
      image: coverFor(bundle),
    });
    setAdded(bundle.id);
    setTimeout(() => setAdded(null), 2000);
  };

  return (
    <main className="catalog-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="catalog-intro section-pad">
        <p className="catalog-eyebrow">
          {isAr ? "مختارات جاهزة" : "Curated sets"}
        </p>
        <h1 className="font-heading">{isAr ? "الحزم" : "Bundles"}</h1>
        <p className="catalog-description">
          {isAr
            ? "مجموعات منسقة تجمع القطع التي تحب استخدامها معاً."
            : "Thoughtful stationery pairings for the rituals you already have."}
        </p>
      </section>

      {!bundles.length ? (
        <p style={{ padding: "0 2rem 4rem", color: "var(--muted)" }}>
          {isAr
            ? "لا توجد حزم متاحة حالياً."
            : "No bundles available right now — check back soon."}
        </p>
      ) : (
        <section className="bundle-grid section-pad">
          {bundles.map((bundle) => {
            const image = coverFor(bundle);
            const hoverImage = hoverImageFor(bundle);

            return (
              <article key={bundle.id} className="shop-product-card">
                <Link
                  href={`/bundles/${bundle.id}`}
                  className="shop-product-link"
                  aria-label={
                    isAr ? `عرض ${bundle.name_ar}` : `View ${bundle.name_en}`
                  }
                >
                  <div className="shop-product-media">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="shop-product-image shop-product-image-primary"
                        src={image}
                        alt={isAr ? bundle.name_ar : bundle.name_en}
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : null}
                    {hoverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="shop-product-image shop-product-image-hover"
                        src={hoverImage}
                        alt=""
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : null}
                    <button
                      type="button"
                      className="shop-product-action"
                      onClick={(e) => handleAdd(e, bundle)}
                    >
                      {added === bundle.id
                        ? isAr
                          ? "تمت الإضافة ✓"
                          : "Added ✓"
                        : isAr
                          ? "أضف الحزمة إلى السلة"
                          : "Add to cart"}
                    </button>
                  </div>

                  <div className="shop-product-details" dir={isAr ? "rtl" : "ltr"}>
                    <h2 className={isAr ? "font-arabic-body" : "font-body"}>
                      {isAr ? bundle.name_ar : bundle.name_en}
                    </h2>
                    <p className={isAr ? "font-arabic" : "font-menu"}>
                      {isAr
                        ? `${Number(bundle.price).toLocaleString()} دج`
                        : `${Number(bundle.price).toLocaleString()} DA`}
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
