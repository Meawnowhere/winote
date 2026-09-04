import Link from "next/link";

export default function DigitalGridCard({ product, lang }) {
  const isAr = lang === "ar";
  const title = isAr ? product.title_ar : product.title_en;

  return (
    <Link
      href={`/digital-downloads/${product.id}`}
      className="digital-grid-card"
    >
      <div className="digital-grid-image-box">
        {product.tag && <span className="digital-grid-tag">{product.tag}</span>}
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={title} />
        ) : (
          <div className="digital-grid-image-placeholder" />
        )}
      </div>

      {product.category && (
        <span className="digital-grid-category">{product.category}</span>
      )}

      <p className="digital-grid-title">{title}</p>
      <p className="digital-grid-price">
        {product.price === 0
          ? isAr
            ? "مجاني"
            : "FREE"
          : `${product.price.toLocaleString()} DA`}
      </p>
    </Link>
  );
}
