"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="simple-content-page" dir={isAr ? "rtl" : "ltr"}>
      
      <h1 className="font-heading">{isAr ? "تواصل معنا" : "Contact us"}</h1>
      <p>
        {isAr
          ? "للطلبات الخاصة أو أي سؤال، يسعدنا أن نسمع منك."
          : "For custom orders or any questions, we would love to hear from you."}
      </p>
      <a href="mailto:winote03@gmail.com">winote03@gmail.com</a>
      <a href="tel:+213541938029">+213 541 938 029</a>
    </main>
  );
}
