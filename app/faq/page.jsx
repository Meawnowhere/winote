"use client";

import { useLanguage } from "@/context/LanguageContext";

const faqs = [
  {
    q: {
      en: "When will my order ship?",
      ar: "متى يُشحن طلبي؟",
    },
    a: {
      en: "Orders are fulfilled within 24h-3 business days. Transit times noted at checkout are an estimate and not guaranteed.",
      ar: "يتم تجهيز الطلبات خلال 24 ساعة إلى 3 أيام عمل. مدة التوصيل المذكورة عند الدفع تقديرية وغير مضمونة.",
    },
  },
  {
    q: {
      en: "What printing services do you offer?",
      ar: "ما هي خدمات الطباعة التي تقدمونها؟",
    },
    a: {
      en: "We offer a wide range of custom printing services! This includes personal stickers, business cards, and anything else related to printing. If you have a custom printing request, feel free to reach out to us!",
      ar: "نقدّم مجموعة واسعة من خدمات الطباعة المخصصة! تشمل الملصقات الشخصية وبطاقات الأعمال وكل ما يتعلق بالطباعة. إذا كان لديك طلب طباعة خاص، لا تتردد في التواصل معنا!",
    },
  },
];

export default function FaqPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main className="simple-content-page faq-page" dir={isAr ? "rtl" : "ltr"}>
      
      <h1 className="font-heading">FAQ</h1>

      <div className="faq-list">
        {faqs.map((item, index) => (
          <div className="faq-item" key={index}>
            <h2 className={isAr ? "font-arabic-heading" : "font-heading"}>
              {isAr ? item.q.ar : item.q.en}
            </h2>
            <p>{isAr ? item.a.ar : item.a.en}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
