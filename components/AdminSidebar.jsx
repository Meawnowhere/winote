"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "@/components/Navbar";

const labels = {
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  products: { en: "Products", ar: "المنتجات" },
  orders: { en: "Orders", ar: "الطلبات" },
  categories: { en: "Categories", ar: "الفئات" },
  bundles: { en: "Bundles", ar: "الحزم" },
  digital: { en: "Digital downloads", ar: "التحميلات الرقمية" },
  feedback: { en: "Feedback photos", ar: "صور العملاء" },
  threadColors: { en: "Thread colors", ar: "ألوان الخيط" },
  siteImages: { en: "Landing page images", ar: "صور الصفحة الرئيسية" },
  signout: { en: "Sign out", ar: "تسجيل الخروج" },
};

const links = [
  { href: "/admin", key: "dashboard" },
  { href: "/admin/products", key: "products" },
  { href: "/admin/orders", key: "orders" },
  { href: "/admin/categories", key: "categories" },
  { href: "/admin/bundles", key: "bundles" },
  { href: "/admin/digital-downloads", key: "digital" },
  { href: "/admin/thread-colors", key: "threadColors" },
  { href: "/admin/site-images", key: "siteImages" },
  { href: "/admin/feedback", key: "feedback" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const isAr = lang === "ar";
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <>
      {/* Compact bar shown only on small screens — the full nav below
          becomes a fullscreen overlay toggled from here. */}
      <div className="admin-topbar" dir={isAr ? "rtl" : "ltr"}>
        <div className="admin-topbar-logo">
          <Logo height={28} />
        </div>
        <button
          type="button"
          className="admin-topbar-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={isAr ? "القائمة" : "Menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div>
          <div className="admin-logo">
            <Logo height={40} />
          </div>

          <div className="admin-lang-toggle">
            <span className={!isAr ? "active" : ""} onClick={() => setLang("en")}>
              en
            </span>
            <span className="admin-lang-sep">/</span>
            <span className={isAr ? "active" : ""} onClick={() => setLang("ar")}>
              ar
            </span>
          </div>

          <nav className="admin-nav">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`admin-nav-link ${pathname === link.href ? "active" : ""}`}
              >
                {labels[link.key][lang]}
              </Link>
            ))}
          </nav>
        </div>

        <button className="admin-signout" onClick={handleSignOut}>
          {labels.signout[lang]}
        </button>
      </aside>
    </>
  );
}
