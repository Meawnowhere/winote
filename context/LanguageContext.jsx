"use client";

import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext(null);

export const translations = {
  en: {
    navShopAll: "Shop All",
    navCustomize: "Customize",
    navCollections: "Collections",
    navBundles: "Bundles",
    navDigital: "Digital Downloads",
    navNewest: "Newest products",
    navAbout: "About us",
    dropdownNotebooks: "Notebooks",
    dropdownPlanners: "Planners & Calendars",
    dropdownMemopads: "Memopads",
    dropdownStickers: "Stickers",
    dropdownSketchbooks: "Sketchbooks",
    cart: "Cart",
    searchPlaceholder: "Search products...",
    heroButton: "view more",
    collectionsHeading: "shop by collections",
    collectionNotebooks: "Notebooks",
    collectionPlanners: "planners & calendars",
    collectionMemopads: "memopads",
    collectionStickers: "stickers",
    promoLine1: "meet the new",
    promoLine2: "mini notebooks",
    promoText: "Snoopy notebook, made by us!",
    promoButton: "shop now",
    bestSellers: "Best Sellers",
    newRelease: "New release",
    footerExplore: "explore",
    footerInfo: "Informations",
    footerSocial: "Social",
    footerContact: "Contact",
    footerShopAll: "Shop all",
    footerCustomize: "Customize",
    footerNotebooks: "Notebooks",
    footerPlanners: "Planners",
    footerStickers: "Stickers",
    footerMemopads: "Memopads",
    footerSketchbooks: "Sketchbooks",
    footerAbout: "About us",
    footerFaq: "FAQ",
    footerCustom: "Custom Orders",
    footerFeedback: "Feedback",
    footerRights: "©2026 winote. all rights reserved.",
  },
  ar: {
    navShopAll: "المتجر",
    navCustomize: "خصص منتجك",
    navCollections: "المجموعات",
    navBundles: "الحزم",
    navDigital: "تحميلات رقمية",
    navNewest: "أحدث المنتجات",
    navAbout: "من نحن",
    dropdownNotebooks: "دفاتر",
    dropdownPlanners: "أجندات وتقويم",
    dropdownMemopads: "ميمو باد",
    dropdownStickers: "ستيكرز",
    dropdownSketchbooks: "كراسات رسم",
    cart: "السلة",
    searchPlaceholder: "ابحث عن منتج...",
    heroButton: "اكتشف المزيد",
    collectionsHeading: "تسوق حسب المجموعات",
    collectionNotebooks: "دفاتر",
    collectionPlanners: "أجندات وتقويم",
    collectionMemopads: "ميمو باد",
    collectionStickers: "ستيكرز",
    promoLine1: "تعرف على",
    promoLine2: "الدفاتر الصغيرة الجديدة",
    promoText: "دفتر سنوبي، من صنعنا!",
    promoButton: "تسوق الآن",
    bestSellers: "الافضل مبيعا",
    newRelease: "منتجات جديدة",
    footerExplore: "استكشف",
    footerInfo: "معلومات",
    footerSocial: "تواصل",
    footerContact: "اتصل بنا",
    footerShopAll: "كل المنتجات",
    footerCustomize: "خصص منتجك",
    footerNotebooks: "دفاتر",
    footerPlanners: "أجندات",
    footerStickers: "ستيكرز",
    footerMemopads: "ميمو باد",
    footerSketchbooks: "كراسات رسم",
    footerAbout: "من نحن",
    footerFaq: "الأسئلة الشائعة",
    footerCustom: "طلبات خاصة",
    footerFeedback: "آراء العملاء",
    footerRights: "© 2026 وينوت. جميع الحقوق محفوظة.",
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = (key) => translations[lang][key] ?? translations.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx)
    throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
