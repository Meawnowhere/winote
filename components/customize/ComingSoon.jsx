"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function ComingSoon({ productKey, titleEn, titleAr }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const kind = productKey || titleEn.toLowerCase().split(" ")[0];
  const productImage = `/images/customize/${kind}-card.jpg`;

  return (
    <main className={`soon-page soon-${kind}`}>
      <div className="soon-layout">
        <section className="soon-copy">
          <Link href="/customize" className="soon-back">
            {isAr ? "العودة إلى الاستوديو" : "← Back to the studio"}
          </Link>
          <h1 className={isAr ? "font-arabic-heading" : ""}>
            {isAr ? (
              <>
                شيء جميل <em>قادم.</em>
              </>
            ) : (
              <>
                A little more time
                <br />
                for something <em>beautiful.</em>
              </>
            )}
          </h1>
          <p className="soon-product">{isAr ? titleAr : titleEn}</p>
          <p className="chub-sub">
            {isAr
              ? "نحن نجهز أدوات التخصيص بعناية. سيكون هذا القسم متاحاً قريباً."
              : "We are putting the finishing touches on this customizer. It will be ready soon."}
          </p>
          <Link href="/customize/notebook" className="chub-soon-link">
            {isAr
              ? "جرّب مخصص الدفاتر الآن ←"
              : "Try the Notebook customizer →"}
          </Link>
        </section>

        <div
          className="soon-art"
          style={{ "--soon-image": `url("${productImage}")` }}
        >
          <span className="soon-art-ring" />
          <div className="soon-product-card">
            <div className="soon-product-image" />
            <span className="soon-product-tape" />
          </div>
          <span className="soon-stamp">{isAr ? "قريباً" : "COMING SOON"}</span>
          <span className="soon-star">✦</span>
        </div>
      </div>
    </main>
  );
}
