"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import FreeDownloadCTA from "@/components/FreeDownloadCTA";

export default function DigitalProductDetail({ product }) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const router = useRouter();
  const isAr = lang === "ar";
  const title = isAr ? product.title_ar : product.title_en;
  const alternateTitle = isAr ? product.title_en : product.title_ar;
  const description = isAr ? product.description_ar : product.description_en;
  const isFree = Number(product.price) === 0;
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addDigitalItem = () => {
    addItem(
      {
        id: product.id,
        type: "digital",
        name_en: product.title_en || "Digital download",
        name_ar: product.title_ar || "تحميل رقمي",
        price: Number(product.price) || 0,
        image: product.image_url || "",
      },
      quantity,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  };

  const buyDigitalItem = () => {
    addDigitalItem();
    router.push("/checkout");
  };

  return (
    <main className="digital-pdp" dir={isAr ? "rtl" : "ltr"}>
      <p className="digital-pdp-breadcrumb">
        <Link href="/">{isAr ? "الرئيسية" : "Home"}</Link>
        {" / "}
        <Link href="/digital-downloads">
          {isAr ? "المجموعة الرقمية" : "Digital Collection"}
        </Link>
        {" / "}
        <span>{title}</span>
      </p>

      <div className="digital-pdp-layout">
        <div className="digital-pdp-gallery">
          <div className="digital-pdp-thumbnails">
            <div className="digital-pdp-thumbnail">
              {product.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image_url} alt="" />
              ) : (
                <span />
              )}
            </div>
          </div>
          <div className="digital-pdp-image">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image_url} alt={title} />
            ) : (
              <div className="digital-pdp-image-placeholder" />
            )}
          </div>
        </div>

        <div className="digital-pdp-info">
          {product.category && (
            <span className="digital-pdp-category">{product.category}</span>
          )}
          <h1 className={isAr ? "font-arabic-heading" : "font-heading"}>
            {title}
          </h1>
          {alternateTitle && (
            <p className="digital-pdp-alternate-title">{alternateTitle}</p>
          )}
          <div className="digital-pdp-price-row">
            <span>
              {isFree
                ? isAr
                  ? "مجاني"
                  : "FREE"
                : `${Number(product.price).toLocaleString()} DA`}
            </span>
          </div>
          <div className="digital-pdp-divider" />

          <div className="digital-pdp-quantity">
            <p>{isAr ? "الكمية" : "QUANTITY"}</p>
            <div>
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label={isAr ? "تقليل الكمية" : "Decrease quantity"}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
              >
                +
              </button>
            </div>
          </div>

          <div className="digital-pdp-buy">
            {isFree ? (
              <FreeDownloadCTA
                product={product}
                lang={lang}
                quantity={quantity}
              />
            ) : (
              <>
                <button
                  type="button"
                  className="digital-product-add"
                  onClick={addDigitalItem}
                >
                  {added
                    ? isAr
                      ? "تمت الإضافة ✓"
                      : "ADDED TO CART ✓"
                    : isAr
                      ? "أضف إلى السلة"
                      : "ADD TO CART"}
                </button>
                <button
                  type="button"
                  className="digital-product-buy"
                  onClick={buyDigitalItem}
                >
                  {isAr ? "اشترِ الآن" : "BUY NOW"}
                </button>
              </>
            )}
          </div>

          {description && (
            <div className="digital-pdp-description">
              <p className="digital-pdp-desc-label">
                {isAr ? "الوصف" : "DESCRIPTION"}
              </p>
              <p style={{ whiteSpace: "pre-line" }}>{description}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
