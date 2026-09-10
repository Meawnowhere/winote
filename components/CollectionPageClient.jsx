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
  const collectionAdditions =
    slug === "notebooks"
      ? [
          {
            id: "mini-notebook",
            name: "Snoopy Mini Notebook",
            nameAr: "دفتر سنوبي الصغير",
            price: 2200,
            image: "/images/customize/notebook-card.jpg",
            hoverImage: "/images/p7.png",
            badge: "New",
            badgeAr: "جديد",
            collections: ["notebooks"],
            swatches: ["#33415c", "#d9d1c4"],
            href: "/customize/notebook",
          },
          {
            id: "custom-bookmark",
            name: "Custom Bookmark",
            nameAr: "فاصل كتاب مخصص",
            price: 650,
            image: "/images/customize/bookmark-card.png",
            hoverImage: "/images/customize/bookmark-card.png",
            badge: "Made to order",
            badgeAr: "مصنوع حسب الطلب",
            collections: ["notebooks"],
            swatches: ["#bd684b", "#c9a876", "#33415c"],
            href: "/customize/bookmark",
          },
        ].filter(
          (addition) =>
            !collectionProducts.some((product) => product.id === addition.id),
        )
      : [];
  const productsWithAdditions = [...collectionProducts, ...collectionAdditions];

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
      {productsWithAdditions.length === 0 ? (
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
          {productsWithAdditions.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </main>
  );
}
