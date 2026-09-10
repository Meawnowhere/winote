"use client";

import { usePathname } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import AdminLocale from "@/components/AdminLocale";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main" dir={lang === "ar" ? "rtl" : "ltr"}>
        <AdminLocale>{children}</AdminLocale>
      </main>
    </div>
  );
}
