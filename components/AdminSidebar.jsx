"use client";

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
  signout: { en: "Sign out", ar: "تسجيل الخروج" },
};

const links = [
  { href: "/admin", key: "dashboard" },
  { href: "/admin/products", key: "products" },
  { href: "/admin/orders", key: "orders" },
  { href: "/admin/categories", key: "categories" },
  { href: "/admin/bundles", key: "bundles" },
  { href: "/admin/digital-downloads", key: "digital" },
  { href: "/admin/feedback", key: "feedback" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const isAr = lang === "ar";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="admin-sidebar" dir={isAr ? "rtl" : "ltr"}>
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
  );
}
