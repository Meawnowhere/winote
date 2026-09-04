"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { collectionMeta } from "@/lib/catalog";

const collectionImages = {
  notebooks: "/images/p1.jpg",
  planners: "/images/p4.jpg",
  stickers: "/images/p7.jpg",
  memopads: "/images/photo1.webp",
  sketchbooks: "/images/p6.webp",
};

export default function CollectionsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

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
                src={collectionImages[slug]}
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
