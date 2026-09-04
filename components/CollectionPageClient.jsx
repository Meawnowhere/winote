"use client";

import { useLanguage } from "@/context/LanguageContext";
import ProductCard from "@/components/ProductCard";
import { collectionMeta } from "@/lib/catalog";

export default function CollectionPageClient({ slug, initialProducts }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const collection = collectionMeta[slug] || collectionMeta.notebooks;

  const collectionProducts = initialProducts.filter((product) =>
    product.collections.includes(slug),
  );

  return (
    <main className="catalog-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="catalog-intro section-pad">
        
        <h1 className="font-heading">
          {isAr ? collection.titleAr : collection.title}
        </h1>
        <p className="catalog-description">
          {isAr ? collection.descriptionAr : collection.description}
        </p>
      </section>
      {collectionProducts.length === 0 ? (
        <p className="admin-empty">
          {isAr
            ? "لا توجد منتجات في هذه المجموعة بعد. تأكد من أن الفئة في لوحة التحكم لها نفس المعرّف (slug)."
            : "No products in this collection yet "}
        </p>
      ) : (
        <section
          className="shop-grid section-pad"
          aria-label={isAr ? collection.titleAr : collection.title}
        >
          {collectionProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </main>
  );
}
