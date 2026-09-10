"use client";

import { useState } from "react";
import { requestFreeDownload } from "@/app/digital-downloads/actions";
import { useCart } from "@/context/CartContext";

export default function FreeDownloadCTA({ product, lang, quantity = 1 }) {
  const { addItem, items } = useCart();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [downloadUrl, setDownloadUrl] = useState("");
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const isAr = lang === "ar";
  const isInCart =
    added ||
    items.some((item) => item.type === "digital" && item.id === product.id);

  const addDownloadToCart = () => {
    addItem(
      {
        id: product.id,
        type: "digital",
        name_en: product.title_en || "Digital download",
        name_ar: product.title_ar || "تحميل رقمي",
        price: 0,
        image: product.image_url || "",
      },
      quantity,
    );
    setAdded(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    const result = await requestFreeDownload(product.id, email);
    if (result?.success) {
      setStatus("sent");
      setDownloadUrl(result.downloadUrl || "");
    } else {
      setStatus("error");
      setErrorMsg(
        result?.error || (isAr ? "حدث خطأ ما." : "Something went wrong."),
      );
    }
  };

  if (status === "sent") {
    return (
      <div className="digital-success">
        {downloadUrl ? (
          <a
            className="digital-direct-download"
            href={downloadUrl}
            target="_blank"
            rel="noreferrer"
          >
            {isAr ? "تحميل الملف مباشرة" : "Download the file directly"}
          </a>
        ) : (
          <p>{isAr ? "تحقق من بريدك الإلكتروني!" : "Check your email!"}</p>
        )}
      </div>
    );
  }

  if (!isInCart) {
    return (
      <button
        type="button"
        className="digital-product-add"
        onClick={addDownloadToCart}
      >
        {isAr ? "أضف إلى السلة" : "ADD TO CART"}
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="digital-cta-form">
      <input
        type="email"
        required
        placeholder={isAr ? "بريدك الإلكتروني" : "Your email"}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        dir={isAr ? "rtl" : "ltr"}
        className="digital-cta-input"
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className="digital-cta-btn"
      >
        {status === "sending" ? "…" : isAr ? "احصل عليه" : "GET DOWNLOAD"}
      </button>
      <p className="digital-cart-confirmation">
        {isAr
          ? "تمت الإضافة إلى السلة. أدخل بريدك الإلكتروني لاستلام التحميل."
          : "Added to your cart. Enter your email to receive the download."}
      </p>
      {status === "error" && <p className="digital-error">{errorMsg}</p>}
    </form>
  );
}
