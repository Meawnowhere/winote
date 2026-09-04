"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "./Navbar";

function ColumnTitle({ children, isAr }) {
  return (
    <p
      style={{
        fontSize: "0.72rem",
        fontWeight: 400,
        letterSpacing: "0.15em",
        fontFamily: isAr ? "var(--font-arabic-heading)" : "var(--font-heading)",
        textTransform: isAr ? "none" : "uppercase",
        color: "var(--fg)",
        marginBottom: "1.1rem",
      }}
    >
      {children}
    </p>
  );
}

export default function Footer() {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";

  const explore = [
    { key: "footerShopAll", href: "/shop" },
    { key: "footerCustomize", href: "/customize" },
    { key: "footerNotebooks", href: "/collections/notebooks" },
    { key: "footerPlanners", href: "/collections/planners" },
    { key: "footerStickers", href: "/collections/stickers" },
    { key: "footerMemopads", href: "/collections/memopads" },
    { key: "footerSketchbooks", href: "/collections/sketchbooks" },
  ];

  const info = [
    { key: "footerAbout", href: "/about" },
    { key: "footerFaq", href: "/faq" },
    { key: "footerCustom", href: "/contact" },
    { key: "footerFeedback", href: "/feedback" },
  ];

  return (
    <footer
      className="site-footer"
      dir={isAr ? "rtl" : "ltr"}
      style={{ background: "var(--footer-bg)", paddingTop: "4.5rem" }}
    >
      <div
        style={{
          maxWidth: "1300px",
          margin: "0 auto",
          padding: "0 2rem 3rem",
          display: "grid",
          gridTemplateColumns: "1.4fr repeat(4, 1fr)",
          gap: "2.5rem",
        }}
        className="footer-grid"
      >
        <div className="footer-brand">
          <Logo height={70} />
        </div>

        <div>
          <ColumnTitle isAr={isAr}>{t("footerExplore")}</ColumnTitle>
          {explore.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className="footer-link"
              style={
                isAr ? { fontFamily: "var(--font-arabic-body)" } : undefined
              }
            >
              {t(l.key)}
            </Link>
          ))}
        </div>

        <div>
          <ColumnTitle isAr={isAr}>{t("footerInfo")}</ColumnTitle>
          {info.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className="footer-link"
              style={
                isAr ? { fontFamily: "var(--font-arabic-body)" } : undefined
              }
            >
              {t(l.key)}
            </Link>
          ))}
        </div>

        <div>
          <ColumnTitle isAr={isAr}>{t("footerSocial")}</ColumnTitle>
          <div className="footer-social-links">
            <a
              href="https://www.instagram.com/wi.note?igsi=aDltdGJkbW54eG1r"
              className="social-icon"
              aria-label="Instagram"
              title="Winote on Instagram"
              target="_blank"
              rel="noreferrer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/social/instagram.svg"
                alt=""
                className="social-icon-image"
              />
            </a>
            <a
              href="https://www.tiktok.com/@winote_?_r=1&_t=ZS-99NZ6VTXsYO"
              className="social-icon"
              aria-label="TikTok"
              title="Winote on TikTok"
              target="_blank"
              rel="noreferrer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/social/tiktok.svg"
                alt=""
                className="social-icon-image"
              />
            </a>
          </div>
        </div>

        <div>
          <ColumnTitle isAr={isAr}>{t("footerContact")}</ColumnTitle>
          <p
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{
              fontSize: "0.95rem",
              color: "var(--fg)",
              marginBottom: "0.3rem",
            }}
          >
            Phone: +213 541938029
          </p>
          <p
            className={isAr ? "font-arabic-body" : "font-body"}
            style={{ fontSize: "0.95rem", color: "var(--fg)" }}
          >
            Email: winote03@gmail.com
          </p>
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(20,21,26,0.15)" }}>
        <p
          className={isAr ? "font-arabic-body" : "font-body"}
          style={{
            textAlign: "center",
            fontSize: "0.85rem",
            color: "var(--fg)",
            padding: "1.25rem 2rem",
          }}
        >
          {t("footerRights")}
        </p>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
