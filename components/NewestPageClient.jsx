"use client";

import { useLanguage } from "@/context/LanguageContext";
import ProductCard from "@/components/ProductCard";

export default function NewestPageClient({ initialProducts }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="catalog-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="catalog-intro section-pad">
       
        <h1 className="font-heading">
          {isAr ? "أحدث المنتجات" : "Newest products"}
        </h1>
      
      </section>
      {initialProducts.length === 0 ? (
        <p className="admin-empty">
          {isAr ? "لا توجد منتجات بعد." : "No products yet."}
        </p>
      ) : (
        <section
          className="shop-grid section-pad"
          aria-label={isAr ? "أحدث المنتجات" : "Newest products"}
        >
          {initialProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </main>
  );
}
