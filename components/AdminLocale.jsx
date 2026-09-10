"use client";

import { useEffect } from "react";
import { useLanguage, translations } from "@/context/LanguageContext";

const ADMIN_TEXT_KEYS = [
  "adminOverview",
  "adminDashboard",
  "adminCatalog",
  "adminFulfillment",
  "adminStorefront",
  "adminCommunity",
  "adminCustomizeStudio",
  "adminTotalOrders",
  "adminPending",
  "adminProducts",
  "adminRevenue",
  "adminRecentOrders",
  "adminOrder",
  "adminDateTime",
  "adminCustomer",
  "adminTotal",
  "adminStatus",
  "adminNoOrders",
  "adminNoProducts",
  "adminNoProductsBundle",
  "adminNoProductsFilter",
  "adminNewProductBtn",
  "adminNewProduct",
  "adminOrders",
  "adminCategories",
  "adminBundles",
  "adminDigitalDownloads",
  "adminFeedbackPhotos",
  "adminThreadColors",
  "adminLandingImages",
  "adminSave",
  "adminSaveChanges",
  "adminDelete",
  "adminDeleteOrder",
  "adminDeleteBundle",
  "adminDeleteProduct",
  "adminBackToOrders",
  "adminOrderStatus",
  "adminUpdateStatus",
  "adminSaveStatus",
  "adminPaymentSummary",
  "adminDelivery",
  "adminItems",
  "adminCustomerInfo",
  "adminDeliveryAddress",
  "adminDeliveryMethod",
  "adminCustomerNote",
  "adminOrderContents",
  "adminMadeToOrder",
  "adminCustomizationDetails",
  "adminNoUploadedImage",
  "adminNewBundle",
  "adminEditBundle",
  "adminNewCategory",
  "adminEditCategory",
  "adminNewDownloadBtn",
  "adminNewDigitalDownload",
  "adminEditDownload",
  "adminEditProduct",
  "adminEditProductArrow",
  "adminNewThreadColor",
  "adminNoCategories",
  "adminNoFeedback",
  "adminNoThreadColors",
  "adminNoBundles",
  "adminNoDigitalDownloads",
  "adminCategory",
  "adminCategoryHint",
  "adminColor",
  "adminColorsOptional",
  "adminNoColorsHint",
  "adminHex",
  "adminName",
  "adminNameEn",
  "adminNameAr",
  "adminDescriptionEn",
  "adminDescriptionAr",
  "adminPrice",
  "adminPriceDa",
  "adminPriceFree",
  "adminBundlePrice",
  "adminImageUrl",
  "adminFile",
  "adminPdfFile",
  "adminCoverImage",
  "adminCurrentImages",
  "adminReplaceCover",
  "adminReplacePdf",
  "adminCaptionEn",
  "adminCaptionAr",
  "adminPhone",
  "adminEmail",
  "adminPassword",
  "adminWilaya",
  "adminQuantity",
  "adminLineItems",
  "adminPlaced",
  "adminUploadedArtwork",
  "adminWithoutThread",
  "adminStandard",
  "adminCustomized",
  "adminNew",
  "adminFreeDownload",
  "adminProductsInBundle",
  "adminVisibleOnStorefront",
  "adminCreate",
  "adminCreateBundle",
  "adminCreateProduct",
  "adminAddCategory",
  "adminAddColor",
  "adminAddColorBtn",
  "adminAddCommunityPhotos",
  "adminUploadPhotos",
  "adminPublishedArchive",
  "adminFeedbackSetup",
  "adminFindProduct",
  "adminFrame",
  "adminNotebook",
  "adminSize",
  "adminSlug",
  "adminSubtitle",
  "adminTag",
  "adminThread",
  "adminTitle",
  "adminTitleEn",
  "adminTitleAr",
  "adminType",
  "adminViewFile",
  "adminWinoteAdmin",
  "adminNoneOption",
  "adminConfirmed",
  "adminShipped",
  "adminDelivered",
  "adminCancelled",
];

const EN_TO_AR = Object.fromEntries(
  ADMIN_TEXT_KEYS.map((key) => [translations.en[key], translations.ar[key]]),
);
const AR_TO_EN = Object.fromEntries(
  ADMIN_TEXT_KEYS.map((key) => [translations.ar[key], translations.en[key]]),
);

function translateTree(root, lang) {
  const dictionary = lang === "ar" ? EN_TO_AR : AR_TO_EN;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);
  for (const textNode of nodes) {
    const value = textNode.nodeValue.trim();
    const translated = dictionary[value];
    if (translated) {
      textNode.nodeValue = textNode.nodeValue.replace(value, translated);
    }
  }
}

export default function AdminLocale({ children }) {
  const { lang } = useLanguage();

  useEffect(() => {
    const root = document.querySelector(".admin-main");
    if (!root) return undefined;
    translateTree(root, lang);
    const observer = new MutationObserver(() => translateTree(root, lang));
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [lang]);

  return children;
}