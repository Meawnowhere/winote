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
            const productNames = (bundle.bundle_items || [])
              .map((bi) => (isAr ? bi.products?.name_ar : bi.products?.name_en))
              .filter(Boolean);
            const image = coverFor(bundle);

            return (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.id}`}
                className="bundle-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="bundle-image">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={isAr ? bundle.name_ar : bundle.name_en}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: "var(--bg-soft)",
                      }}
                    />
                  )}
                </div>
                <div className="bundle-copy">
                  <h2 className="font-heading">
                    {isAr ? bundle.name_ar : bundle.name_en}
                  </h2>
                  <p>{isAr ? bundle.description_ar : bundle.description_en}</p>
                  {productNames.length > 0 && (
                    <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                      {productNames.join(" + ")}
                    </p>
                  )}
                  <strong>
                    {Number(bundle.price).toLocaleString()} {isAr ? "دج" : "DA"}
                  </strong>
                  <button type="button" onClick={(e) => handleAdd(e, bundle)}>
                    {added === bundle.id
                      ? isAr
                        ? "تمت الإضافة ✓"
                        : "Added ✓"
                      : isAr
                        ? "أضف الحزمة إلى السلة"
                        : "Add bundle to cart"}
                  </button>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </main>
  );
}
