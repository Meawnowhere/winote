"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { collectionMeta } from "@/lib/catalog";
import { fetchStorefrontCategories } from "@/lib/categories";

// Used only as a last resort — for any collection slug that doesn't have
// a matching category (with a photo) in the database yet, so this page
// never shows a blank image.
const FALLBACK_IMAGES = {
  notebooks: "/images/p1.jpg",
  "mini-notebook": "/images/p7.jpg",
  bookmarks: "/images/customize/bookmark-card.jpg",
  planners: "/images/p4.jpg",
  stickers: "/images/p7.jpg",
  memopads: "/images/photo1.webp",
  sketchbooks: "/images/p6.webp",
};

export default function CollectionsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  // Same source as the homepage's "shop by collections" section, so a
  // photo set once in Admin → Categories shows up identically on both
  // pages instead of each page having its own hardcoded picture.
  const [imagesBySlug, setImagesBySlug] = useState({});

  useEffect(() => {
    let isCurrent = true;
    fetchStorefrontCategories()
      .then((categories) => {
        if (!isCurrent) return;
        const map = Object.fromEntries(
          categories
            .filter((c) => c.image_url)
            .map((c) => [c.slug, c.image_url]),
        );
        setImagesBySlug(map);
      })
      .catch(() => {
        if (isCurrent) setImagesBySlug({});
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <main className="catalog-page" dir={isAr ? "rtl" : "ltr"}>
      <section className="catalog-intro section-pad">
        
        <h1 className="font-heading">{isAr ? "المجموعات" : "Collections"}</h1>
        
      </section>

      <section
        className="collection-directory section-pad"
        aria-label={isAr ? "مجموعات وينوت" : "Winote collections"}
      >
        {Object.entries(collectionMeta).map(([slug, collection]) => (
          <Link
            key={slug}
            href={`/collections/${slug}`}
            className="collection-directory-card"
          >
            <div className="collection-directory-image">
              <Image
                src={imagesBySlug[slug] || FALLBACK_IMAGES[slug] || "/images/p6.webp"}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, 20vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="collection-directory-copy">
              <h2 className="font-heading">
                {isAr ? collection.titleAr : collection.title}
              </h2>
              <span>
                {isAr ? "اكتشف المجموعة" : "Explore collection"}{" "}
                <b aria-hidden="true">→</b>
              </span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
