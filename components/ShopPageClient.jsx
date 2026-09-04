"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import ProductCard from "@/components/ProductCard";

function ShopPageContent({ initialProducts }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryValue = searchParams.get("q") || "";
  const q = queryValue.trim().toLowerCase();
  const [sort, setSort] = useState("featured");
  const [searchText, setSearchText] = useState(queryValue);

  // Products already arrived server-rendered via props — no fetch, no
  // loading state, no spinner. They're on the page the instant it paints.
  const products = initialProducts;

  const visibleProducts = useMemo(() => {
    const matching = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.nameAr || "").includes(queryValue.trim()),
        )
      : [...products];

    if (sort === "alphabetical-az") {
      return matching.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === "alphabetical-za") {
      return matching.sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sort === "price-low") {
      return matching.sort((a, b) => a.price - b.price);
    }
    if (sort === "price-high") {
      return matching.sort((a, b) => b.price - a.price);
    }
    if (sort === "date-old") {
      return matching.sort((a, b) => a.addedAt.localeCompare(b.addedAt));
    }
    if (sort === "date-new") {
      return matching.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    }

    // There is no sales metric in the local catalog yet, so these preserve
    // the curated catalog order until Supabase supplies one.
    return matching;
  }, [q, queryValue, sort, products]);

  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(
      nextQuery ? `/shop?q=${encodeURIComponent(nextQuery)}` : "/shop",
    );
  };

  const clearSearch = () => {
    setSearchText("");
    router.push("/shop");
  };

  return (
    <main className="shop-page" dir={isAr ? "rtl" : "ltr"}>
      <div className="shop-toolbar section-pad">
        <form className="shop-page-search" onSubmit={submitSearch}>
          <svg
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7.5" />
            <line x1="21" y1="21" x2="16.4" y2="16.4" />
          </svg>
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={isAr ? "ابحث عن منتج..." : "Search products..."}
            aria-label={isAr ? "البحث عن المنتجات" : "Search products"}
            className={isAr ? "font-arabic-body" : "font-body"}
          />
          {searchText && (
            <button
              type="button"
              className="shop-search-clear"
              onClick={clearSearch}
              aria-label={isAr ? "مسح البحث" : "Clear search"}
            >
              ×
            </button>
          )}
        </form>

        <div className="shop-toolbar-meta">
          <p className="shop-search-summary font-menu">
            {q
              ? isAr
                ? `نتائج البحث عن "${queryValue}" (${visibleProducts.length})`
                : `${visibleProducts.length} results for "${queryValue}"`
              : isAr
                ? `${visibleProducts.length} منتجات`
                : `${visibleProducts.length} products`}
          </p>
          <label className="shop-sort">
            <span>{isAr ? "ترتيب حسب" : "Sort by"}</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label={isAr ? "ترتيب المنتجات" : "Sort products"}
            >
              <option value="featured">{isAr ? "مميز" : "Featured"}</option>
              <option value="relevant">
                {isAr ? "الأكثر صلة" : "Most relevant"}
              </option>
              <option value="best-selling">
                {isAr ? "الأكثر مبيعًا" : "Best selling"}
              </option>
              <option value="alphabetical-az">
                {isAr ? "أبجديًا، أ-ي" : "Alphabetically, A-Z"}
              </option>
              <option value="alphabetical-za">
                {isAr ? "أبجديًا، ي-أ" : "Alphabetically, Z-A"}
              </option>
              <option value="price-low">
                {isAr ? "السعر، من الأقل للأعلى" : "Price, low to high"}
              </option>
              <option value="price-high">
                {isAr ? "السعر، من الأعلى للأقل" : "Price, high to low"}
              </option>
              <option value="date-old">
                {isAr ? "التاريخ، الأقدم" : "Date, old to new"}
              </option>
              <option value="date-new">
                {isAr ? "التاريخ، الأحدث" : "Date, new to old"}
              </option>
            </select>
          </label>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <p className="admin-empty">
          {isAr ? "لا توجد نتائج." : "No products found."}
        </p>
      ) : (
        <section
          className="shop-grid section-pad"
          aria-label={isAr ? "كل المنتجات" : "All products"}
        >
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </main>
  );
}

export default function ShopPageClient({ initialProducts }) {
  return (
    <Suspense
      fallback={
        <main className="shop-page shop-page-loading" aria-busy="true" />
      }
    >
      <ShopPageContent initialProducts={initialProducts} />
    </Suspense>
  );
}
