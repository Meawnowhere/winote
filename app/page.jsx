"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { fetchStorefrontProducts } from "@/lib/storefront-products";
import { fetchFeedbackPhotos } from "@/lib/feedback";
import ProductCard from "@/components/ProductCard";
import FeedbackSection from "@/components/FeedbackSection";

const collectionKeys = [
  { key: "collectionNotebooks", href: "/notepads", img: "/images/p6.webp" },
  { key: "collectionPlanners", href: "/planners", img: "/images/p4.jpg" },
  { key: "collectionMemopads", href: "/notepads", img: "/images/p3.webp" },
  { key: "collectionStickers", href: "/stickers", img: "/images/p2.jpg" },
];

function CollectionCarousel() {
  const trackRef = useRef(null);
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  const scrollBy = (dir) =>
    trackRef.current?.scrollBy({
      left: (isAr ? -dir : dir) * 280,
      behavior: "smooth",
    });

  const ArrowIcon = ({ direction }) => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      ) : (
        <>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </>
      )}
    </svg>
  );

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <button
        className="carousel-arrow"
        onClick={() => scrollBy(-1)}
        aria-label="Previous"
      >
        <ArrowIcon direction="left" />
      </button>

      <div
        ref={trackRef}
        className="collection-track"
        dir={isAr ? "rtl" : "ltr"}
        style={{ flex: 1 }}
      >
        {collectionKeys.map((c) => (
          <Link
            key={c.key}
            href={c.href}
            className="collection-item"
            style={{
              textDecoration: "none",
              flexShrink: 0,
              textAlign: "center",
            }}
          >
            <div className="collection-circle">
              <Image
                src={c.img}
                alt={c.key}
                fill
                sizes="190px"
                style={{ objectFit: "cover" }}
              />
            </div>
            <p
              className={isAr ? "font-arabic-body" : "font-body"}
              style={{ fontSize: "1.15rem", color: "var(--fg)" }}
            >
              {t(c.key)}{" "}
              <span className="collection-item-arrow" aria-hidden="true">
                {isAr ? "←" : "→"}
              </span>
            </p>
          </Link>
        ))}
      </div>

      <button
        className="carousel-arrow"
        onClick={() => scrollBy(1)}
        aria-label="Next"
      >
        <ArrowIcon direction="right" />
      </button>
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
      {/* ── HERO ── */}
      <section
        className="hero-full"
        style={{
          position: "relative",
          height: "78vh",
          minHeight: "460px",
          opacity: 0.8,
        }}
      >
        <Image
          src="/images/p7.jpg"
          alt="Winote stationery flatlay"
          fill
          sizes="100vw"
          style={{ objectFit: "cover" }}
          priority
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.35), rgba(0,0,0,0) 45%)",
          }}
        />
        <Link
          href="/shop"
          className={isAr ? "font-arabic-body" : "font-body"}
          style={{
            position: "absolute",
            [isAr ? "right" : "left"]: "2.5rem",
            bottom: "5.5rem",
            background: "#fff",
            color: "var(--fg)",
            border: "2px solid #000",
            padding: "1.05rem 3rem",
            borderRadius: "999px",
            fontSize: "1.15rem",
            textDecoration: "none",
          }}
        >
          {t("heroButton")}
        </Link>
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
        <CollectionCarousel />
      </section>

      {/* ── PROMO SPLIT ── */}
      <section
        className="promo-split"
        style={{
          display: "grid",
          gridTemplateColumns: isAr ? "1fr 1fr" : "1fr 1fr",
          minHeight: "520px",
        }}
      >
        <div
          className="section-pad"
          style={{
            background: "var(--lavender)",
            display: "flex",
            flexDirection: "column",
            alignItems: isAr ? "flex-end" : "flex-start",
            textAlign: isAr ? "right" : "left",
            justifyContent: "center",
            padding: "4rem",
            order: isAr ? 2 : 1,
          }}
        >
          <h3
            className={isAr ? "font-arabic-heading" : "font-heading"}
            style={{
              fontSize: "clamp(2rem, 3.5vw, 2.8rem)",
              lineHeight: 1.15,
              color: "var(--fg)",
              marginBottom: "1.5rem",
            }}
          >
            {t("promoLine1")}
            <br />
            {t("promoLine2")}
          </h3>
          <svg
            className="squiggle"
            width="200"
            height="20"
            viewBox="0 0 200 20"
            fill="none"
            style={{ marginBottom: "1.5rem" }}
          >
            <path
              d="M2 10 Q 20 -4, 38 10 T 74 10 T 110 10 T 146 10 T 182 10"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
          <p
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{
              fontSize: "1.15rem",
              color: "var(--fg)",
              marginBottom: "2rem",
            }}
          >
            {t("promoText")}
          </p>
          <Link
            href="/shop"
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{
              border: "2px solid #000",
              color: "var(--fg)",
              padding: "1rem 2.7rem",
              borderRadius: "999px",
              width: "fit-content",
              fontSize: "1.1rem",
              textDecoration: "none",
            }}
          >
            {t("promoButton")}
          </Link>
        </div>
        <div
          style={{
            position: "relative",
            minHeight: "320px",
            order: isAr ? 1 : 2,
          }}
        >
          <Image
            src="/images/p1.jpg"
            alt="Snoopy mini notebook and stickers"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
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
