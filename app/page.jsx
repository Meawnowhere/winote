"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { fetchStorefrontProducts } from "@/lib/storefront-products";
import { fetchFeedbackPhotos } from "@/lib/feedback";
import { fetchStorefrontCategories } from "@/lib/categories";
import { fetchSiteImages } from "@/lib/site-images";
import ProductCard from "@/components/ProductCard";
import FeedbackSection from "@/components/FeedbackSection";

// Shown only if the categories table is empty or hasn't been given photos
// yet, so the homepage never renders a blank section.
const FALLBACK_COLLECTIONS = [
  { id: "notebooks", name_en: "Notebooks", name_ar: "دفاتر", slug: "notebooks", image_url: "/images/p7a.jpg" },
  { id: "planners", name_en: "Planners & Calendars", name_ar: "مخططات وتقاويم", slug: "planners", image_url: "/images/p1.jpg" },
  { id: "memopads", name_en: "Memopads", name_ar: "ميمو باد", slug: "memopads", image_url: "/images/p3.webp" },
  { id: "stickers", name_en: "Stickers", name_ar: "ملصقات", slug: "stickers", image_url: "/images/p2.jpg" },
];

// Homepage hero images crossfade through whatever the admin has uploaded
// at /admin/site-images (keys: hero, hero_2, hero_3). Nothing here is
// hardcoded to a specific file in /public/images — that was pulling in
// old/unwanted photos the admin thought were long gone from the project.
// With nothing configured yet, the panel just shows as a plain color
// instead of guessing at a photo.
function HeroFade({ images }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, 4500);
    return () => clearInterval(id);
  }, [images.length]);

  if (!images.length) {
    return <div className="hero-fade-stack hero-fade-empty" aria-hidden="true" />;
  }

  return (
    <div className="hero-fade-stack">
      {images.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={i === 0}
          sizes="(max-width: 900px) 100vw, 50vw"
          className={`hero-fade-img${i === index ? " active" : ""}`}
          style={{ objectFit: "cover" }}
        />
      ))}
    </div>
  );
}

function CollectionsGrid() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    fetchStorefrontCategories()
      .then((data) => {
        if (isCurrent) setCategories(data?.length ? data : FALLBACK_COLLECTIONS);
      })
      .catch(() => {
        if (isCurrent) setCategories(FALLBACK_COLLECTIONS);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  const items = categories || [];

  return (
    <div className="collection-grid">
      {items.map((c) => (
        <Link
          key={c.id}
          href={`/collections/${c.slug}`}
          className="collection-item"
        >
          <div className="collection-circle">
            <Image
              src={c.image_url || "/images/p6.webp"}
              alt={isAr ? c.name_ar : c.name_en}
              fill
              sizes="190px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <p className={isAr ? "font-arabic-body" : "font-body"}>
            {isAr ? c.name_ar : c.name_en}
          </p>
        </Link>
      ))}
    </div>
  );
}

function SectionHeading({ textKey }) {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  return (
    <h2
      className={isAr ? "font-arabic-heading" : "font-heading"}
      dir={isAr ? "rtl" : "ltr"}
      style={{
        textAlign: "center",
        marginBottom: "3rem",
        fontSize: "clamp(1.7rem, 3.4vw, 2.3rem)",
        color: "var(--primary)",
      }}
    >
      {t(textKey)}
    </h2>
  );
}

export default function Home() {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  const [storefrontProducts, setStorefrontProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [feedbackPhotos, setFeedbackPhotos] = useState(undefined);
  const [siteImages, setSiteImages] = useState({});
  const [folderHeroImages, setFolderHeroImages] = useState(null); // null = not checked yet

  // Photos dropped straight into /public/images/hero take priority; the
  // admin-managed site-images photos are only used if that folder is empty.
  useEffect(() => {
    let isCurrent = true;
    fetch("/api/hero-images")
      .then((res) => res.json())
      .then((data) => {
        if (isCurrent) setFolderHeroImages(data?.images || []);
      })
      .catch(() => {
        if (isCurrent) setFolderHeroImages([]);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;

    fetchSiteImages()
      .then((images) => {
        if (isCurrent) setSiteImages(images);
      })
      .catch(() => {
        if (isCurrent) setSiteImages({});
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;

    fetchStorefrontProducts()
      .then((products) => {
        if (isCurrent) setStorefrontProducts(products);
      })
      .catch(() => {
        if (isCurrent) setStorefrontProducts([]);
      })
      .finally(() => {
        if (isCurrent) setProductsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;

    fetchFeedbackPhotos()
      .then((photos) => {
        if (isCurrent) setFeedbackPhotos(photos);
      })
      .catch(() => {
        if (isCurrent) setFeedbackPhotos([]);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  // The storefront query is ordered by newest first. Until sales analytics is
  // available, the first active products are the homepage's featured set.
  const featuredProducts = storefrontProducts.slice(0, 8);
  const newReleases = storefrontProducts.slice(0, 8);

  return (
    <main dir={isAr ? "rtl" : "ltr"}>
      {/* ── HERO ── a color panel (matching the navbar while at the top of
          this page) beside a slowly crossfading image stack. */}
      <section className={`hero-split ${isAr ? "hero-split-ar" : ""}`}>
        <div className="hero-split-copy">
          <h1 className={isAr ? "font-arabic-heading" : "hero-title-en"}>
            {isAr ? (
              <>ادوّن تفاصيلك، على طريقتك.</>
            ) : (
              <>
                Every Page Starts With{" "}
                <span className="hero-title-accent">you</span>
              </>
            )}
          </h1>
          <p className={isAr ? "font-arabic-body" : "font-body"}>
            {isAr
              ? "دفاتر ومخططات صُنعت لتحتضن يومياتك، أفكارك، وتفاصيلك الصغيرة."
              : "Notebooks and planners made to hold your ideas, your lists, and the little details that make up your days."}
          </p>
          <Link href="/shop" className="hero-split-cta">
            {t("heroButton")}
          </Link>
        </div>
        <div className="hero-split-media">
          <HeroFade
            images={
              folderHeroImages && folderHeroImages.length
                ? folderHeroImages
                : [siteImages.hero, siteImages.hero_2, siteImages.hero_3].filter(
                    Boolean,
                  )
            }
          />
        </div>
      </section>

      {/* ── SHOP BY COLLECTIONS ── */}
      <section className="section-pad" style={{ padding: "5rem 2rem 4rem" }}>
        <h2
          className={isAr ? "font-arabic-heading" : "font-heading"}
          style={{
            fontSize: "clamp(2rem, 4vw, 2.75rem)",
            textAlign: "center",
            color: "var(--fg)",
            marginBottom: "3rem",
          }}
        >
          {t("collectionsHeading")}
        </h2>
        <CollectionsGrid />
      </section>

      {/* ── BEST SELLERS ── */}
      <section className="section-pad" style={{ padding: "5rem 2rem" }}>
        <SectionHeading textKey="bestSellers" />
        <div
          className="product-grid"
          style={{ maxWidth: "1300px", margin: "0 auto" }}
        >
          {productsLoading ? (
            <p className="admin-empty">Loading products...</p>
          ) : featuredProducts.length ? (
            featuredProducts.map((product) => (
              <ProductCard key={`featured-${product.id}`} product={product} />
            ))
          ) : (
            <p className="admin-empty">No products available yet.</p>
          )}
        </div>
      </section>

      {/* ── NEW RELEASE ── */}
      <section className="section-pad" style={{ padding: "2rem 2rem 6rem" }}>
        <SectionHeading textKey="newRelease" />
        <div
          className="product-grid"
          style={{ maxWidth: "1300px", margin: "0 auto" }}
        >
          {productsLoading ? (
            <p className="admin-empty">Loading products...</p>
          ) : newReleases.length ? (
            newReleases.map((product) => (
              <ProductCard key={`new-${product.id}`} product={product} />
            ))
          ) : (
            <p className="admin-empty">No products available yet.</p>
          )}
        </div>
      </section>

      <FeedbackSection
        photos={feedbackPhotos}
        loading={feedbackPhotos === undefined}
      />
    </main>
  );
}
