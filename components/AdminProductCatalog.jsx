"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const typeLabels = {
  all: "All products",
  stickers: "Stickers",
  notebooks: "Notebooks",
  frames: "Frames",
  posters: "Posters",
  bookmarks: "Bookmarks",
  planners: "Planners",
  memopads: "Memo pads",
  sketchbooks: "Sketchbooks",
  other: "Other",
};

function getProductType(product) {
  const value =
    `${product.categories?.slug || ""} ${product.categories?.name_en || ""} ${product.name_en || ""}`.toLowerCase();
  if (value.includes("sticker")) return "stickers";
  if (value.includes("notebook") || value.includes("notepad"))
    return "notebooks";
  if (value.includes("frame")) return "frames";
  if (value.includes("poster")) return "posters";
  if (value.includes("bookmark")) return "bookmarks";
  if (value.includes("planner") || value.includes("calendar"))
    return "planners";
  if (value.includes("memo")) return "memopads";
  if (value.includes("sketch")) return "sketchbooks";
  return "other";
}

function ProductImage({ product, type }) {
  const image = [...(product.product_images || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  )[0]?.url;

  return (
    <div className={`admin-catalog-media admin-catalog-media--${type}`}>
      {image ? <img src={image} alt="" /> : <span>W</span>}
      <span className="admin-catalog-type">{typeLabels[type]}</span>
    </div>
  );
}

export default function AdminProductCatalog({ products = [] }) {
  const [activeType, setActiveType] = useState("all");
  const [query, setQuery] = useState("");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const type = getProductType(product);
      const matchesType = activeType === "all" || type === activeType;
      const matchesQuery =
        !normalizedQuery ||
        [product.name_en, product.name_ar, product.categories?.name_en]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesType && matchesQuery;
    });
  }, [activeType, products, query]);

  return (
    <div className="admin-product-catalog">
      <div className="admin-catalog-toolbar">
        <label className="admin-catalog-search">
          <span>Find a product</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
          />
        </label>
        <div
          className="admin-catalog-filters"
          role="tablist"
          aria-label="Filter by product type"
        >
          {Object.entries(typeLabels).map(([type, label]) => {
            const count =
              type === "all"
                ? products.length
                : products.filter((product) => getProductType(product) === type)
                    .length;
            if (type !== "all" && count === 0) return null;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={activeType === type}
                className={`admin-catalog-filter ${activeType === type ? "active" : ""}`}
                key={type}
                onClick={() => setActiveType(type)}
              >
                {label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <p className="admin-empty">No products match this filter.</p>
      ) : (
        <div className="admin-catalog-grid">
          {visibleProducts.map((product) => {
            const type = getProductType(product);
            return (
              <Link
                href={`/admin/products/${product.id}`}
                className={`admin-catalog-card admin-catalog-card--${type}`}
                key={product.id}
              >
                <ProductImage product={product} type={type} />
                <div className="admin-catalog-card-copy">
                  <span className="admin-catalog-category">
                    {product.categories?.name_en || typeLabels[type]}
                  </span>
                  <h2>{product.name_en}</h2>
                  {product.name_ar ? <p dir="rtl">{product.name_ar}</p> : null}
                  <div className="admin-catalog-card-footer">
                    <strong>
                      {Number(product.price || 0).toLocaleString()} DA
                    </strong>
                    <span
                      className={`admin-catalog-status ${product.is_active ? "active" : "hidden"}`}
                    >
                      {product.is_active ? "Active" : "Hidden"}
                    </span>
                  </div>
                </div>
                <span className="admin-catalog-edit">Edit product →</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
