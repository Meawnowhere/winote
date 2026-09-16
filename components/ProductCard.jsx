"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const isAr = lang === "ar";
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    // Card is wrapped in a Link — without these the click would just
    // navigate to the product page instead of adding it to the cart.
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      type: "product",
      name_en: product.name,
      name_ar: product.nameAr,
      price: Number(product.price),
      image: product.image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="shop-product-card">
      <Link
        href={`/product/${product.id}`}
        className="shop-product-link"
        aria-label={isAr ? `عرض ${product.nameAr}` : `View ${product.name}`}
      >
        <div className="shop-product-media">
          <Image
            className="shop-product-image shop-product-image-primary"
            src={product.image}
            alt={isAr ? product.nameAr : product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {product.hoverImage && (
            <Image
              className="shop-product-image shop-product-image-hover"
              src={product.hoverImage}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              aria-hidden="true"
            />
          )}
          {product.badge && (
            <span className="shop-product-badge">
              {isAr ? product.badgeAr : product.badge}
            </span>
          )}
          <button
            type="button"
            className="shop-product-action"
            onClick={handleAddToCart}
          >
            {added
              ? isAr
                ? "أضيف ✓"
                : "Added ✓"
              : isAr
                ? "أضف إلى السلة"
                : "Add to cart"}
          </button>
        </div>

        <div className="shop-product-details" dir={isAr ? "rtl" : "ltr"}>
          <h2 className={isAr ? "font-arabic-body" : "font-body"}>
            {isAr ? product.nameAr : product.name}
          </h2>
          <p className={isAr ? "font-arabic" : "font-menu"}>
            {isAr ? `${product.price} دج` : `${product.price} DA`}
          </p>
          <div
            className="shop-product-swatches"
            aria-label={isAr ? "الألوان المتاحة" : "Available colors"}
          >
            {(Array.isArray(product.swatches) ? product.swatches : []).map(
              (swatch, index) => (
                <span
                  key={`${product.id}-swatch-${index}`}
                  className="swatch-dot"
                  style={{ background: swatch }}
                  aria-hidden="true"
                />
              ),
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
