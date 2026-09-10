"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { products } from "@/lib/catalog";

function ChevronDown() {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function IconSearch(props) {
  return (
    <svg
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      {...props}
    >
      <circle cx="11" cy="11" r="7.5" />
      <line x1="21" y1="21" x2="16.4" y2="16.4" />
    </svg>
  );
}

function IconCart(props) {
  return (
    <svg
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="M4 7h16l-1.5 13H5.5L4 7Z" />
      <path d="M8 7a4 4 0 0 1 8 0" />
    </svg>
  );
}

function IconMenu(props) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      {...props}
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconClose(props) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      {...props}
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function Logo({ height = 60 }) {
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <span
        className="font-heading winote-logo-fallback"
        style={{
          fontSize: `${height * 0.62}px`,
          color: "inherit",
          letterSpacing: "0.01em",
        }}
      >
        winote
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo.png"
      alt="Winote"
      className="winote-logo"
      style={{ height, width: "auto", display: "block" }}
      onError={() => setBroken(true)}
    />
  );
}

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const isAr = lang === "ar";
  const router = useRouter();
  const pathname = usePathname();

  // On the homepage the navbar starts fully transparent (the hero shows
  // straight through it), and switches to the normal solid-white bar as
  // soon as the page is scrolled even slightly — everywhere else it's
  // just the normal navbar.
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!isHome) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);
  const heroTheme = isHome && !scrolled;

  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // desktop hover dropdown
  const [openDrawerGroup, setOpenDrawerGroup] = useState(null); // mobile accordion
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { count: cartCount } = useCart();
  const searchInputRef = useRef(null);

  const navLinks = [
    { key: "navShopAll", href: "/shop" },
    { key: "navCustomize", href: "/customize" },
    {
      key: "navCollections",
      href: "/collections",
      dropdown: [
        { key: "dropdownNotebooks", href: "/collections/notebooks" },
        { key: "dropdownMiniNotebooks", href: "/collections/mini-notebook" },
        { key: "dropdownBookmarks", href: "/collections/bookmarks" },
        { key: "dropdownPlanners", href: "/collections/planners" },
        { key: "dropdownMemopads", href: "/collections/memopads" },
        { key: "dropdownStickers", href: "/collections/stickers" },
        { key: "dropdownSketchbooks", href: "/collections/sketchbooks" },
      ],
    },
    { key: "navBundles", href: "/bundles" },
    { key: "navDigital", href: "/digital-downloads" },
    { key: "navNewest", href: "/newest" },
    { key: "navAbout", href: "/about" },
  ];

  // ---- moving-line indicator: shared between links for a smooth travel ----
  const trackRef = useRef(null);
  const linkRefs = useRef([]);
  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
  });

  const moveIndicatorTo = (el) => {
    if (!el || !trackRef.current) return;
    const trackBox = trackRef.current.getBoundingClientRect();
    const linkBox = el.getBoundingClientRect();
    setIndicator({
      left: linkBox.left - trackBox.left,
      width: linkBox.width,
      visible: true,
    });
  };

  const hideIndicator = () => setIndicator((s) => ({ ...s, visible: false }));

  // ---- dropdown open/close with a short grace period ----
  // The "Collections" dropdown sits a little below its link (visual gap),
  // and that gap isn't covered by any hoverable element. Closing instantly
  // on mouse-leave meant the dropdown vanished before the cursor reached
  // it. A short cancellable delay lets the cursor travel through that gap
  // without the menu disappearing, while still closing normally once the
  // mouse actually leaves the nav/dropdown for good.
  const dropdownCloseTimer = useRef(null);

  const clearDropdownCloseTimer = () => {
    if (dropdownCloseTimer.current) {
      clearTimeout(dropdownCloseTimer.current);
      dropdownCloseTimer.current = null;
    }
  };

  const scheduleDropdownClose = () => {
    clearDropdownCloseTimer();
    dropdownCloseTimer.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 250);
  };

  useEffect(() => clearDropdownCloseTimer, []);

  // ---- functional search: live-filters the real catalog as you type ----
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.nameAr || "").includes(searchQuery.trim()),
      )
      .slice(0, 6);
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // lock page scroll only while the mobile drawer is open — the search
  // overlay should never trap scrolling behind it
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // close the drawer automatically if the viewport grows past the mobile
  // breakpoint (e.g. rotating a tablet, or resizing a browser window)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1181px)");
    const handleChange = (e) => {
      if (e.matches) {
        setMenuOpen(false);
        setOpenDrawerGroup(null);
      }
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/shop?q=${encodeURIComponent(q)}`);
    closeSearch();
  };

  const goToProduct = (id) => {
    router.push(`/product/${id}`);
    closeSearch();
  };

  const closeDrawer = () => {
    setMenuOpen(false);
    setOpenDrawerGroup(null);
  };

  return (
    <>
      <nav
        className={`navbar font-menu${heroTheme ? " navbar-hero" : ""}`}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="navbar-inner">
          {/* Logo */}
          <Link href="/" className="navbar-logo-link" aria-label="Winote home">
            <Logo height={55} />
          </Link>

          {/* Center links w/ moving underline — desktop only */}
          <div
            ref={trackRef}
            className="nav-links nav-desktop-only"
            dir={isAr ? "rtl" : "ltr"}
            onMouseLeave={() => {
              hideIndicator();
              scheduleDropdownClose();
            }}
          >
            {navLinks.map((link, i) => (
              <div
                key={link.key}
                className="nav-link-wrap"
                onMouseEnter={() => {
                  moveIndicatorTo(linkRefs.current[i]);
                  clearDropdownCloseTimer();
                  setOpenDropdown(link.dropdown ? link.key : null);
                }}
              >
                <Link
                  href={link.href}
                  ref={(el) => (linkRefs.current[i] = el)}
                  className="nav-link"
                  style={{
                    fontFamily: isAr ? "var(--font-arabic)" : undefined,
                  }}
                >
                  {t(link.key)}
                  {link.dropdown && <ChevronDown />}
                </Link>

                {link.dropdown && openDropdown === link.key && (
                  <div
                    className="nav-dropdown"
                    onMouseEnter={clearDropdownCloseTimer}
                    onMouseLeave={scheduleDropdownClose}
                  >
                    {link.dropdown.map((item) => (
                      <Link
                        key={item.key}
                        href={item.href}
                        className="nav-dropdown-item"
                        style={{
                          fontFamily: isAr ? "var(--font-arabic)" : undefined,
                          textTransform: isAr ? "none" : "uppercase",
                          textAlign: isAr ? "right" : "left",
                        }}
                      >
                        {t(item.key)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Shared line: its transform origin changes for RTL in CSS. */}
            <span
              className="nav-indicator"
              data-direction={isAr ? "rtl" : "ltr"}
              data-visible={indicator.visible ? "true" : "false"}
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
              }}
            />
          </div>

          {/* Right controls — desktop only */}
          <div className="nav-desktop-only nav-desktop-controls">
            <button
              type="button"
              className="lang-toggle"
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              aria-label="Toggle language"
            >
              <span className={`lang-option${lang === "ar" ? " active" : ""}`}>
                arabic
              </span>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span className={`lang-option${lang === "en" ? " active" : ""}`}>
                english
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="icon-btn"
              aria-label="Search"
            >
              <IconSearch />
            </button>

            <Link
              href="/cart"
              className="icon-btn nav-cart-link"
              aria-label="Cart"
            >
              <IconCart />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </div>

          {/* Mobile-only controls: hamburger, search, cart. The hamburger
              comes first in the markup so it's the true outermost element
              (leftmost in English, rightmost in Arabic) rather than
              search/cart. Visibility is handled entirely by CSS media
              queries (no inline display styles), so there is nothing for
              specificity/!important rules to fight over and the hamburger
              can never end up unclickable. */}
          <div className="nav-mobile-only nav-mobile-controls">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="mobile-menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="icon-btn nav-mobile-icon"
              aria-label="Search"
            >
              <IconSearch />
            </button>

            <Link
              href="/cart"
              className="icon-btn nav-mobile-icon nav-cart-link"
              aria-label="Cart"
            >
              <IconCart />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </nav>

      {/* ---- search bar: boxed input, live results dropdown ---- */}
      {searchOpen && (
        <div className="search-bar" dir={isAr ? "rtl" : "ltr"}>
          <form className="search-bar-inner" onSubmit={submitSearch}>
            <svg
              width="17"
              height="17"
              fill="none"
              stroke="var(--muted)"
              strokeWidth="1.35"
              viewBox="0 0 24 24"
              style={{ flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <div className="search-input-wrap">
              <input
                ref={searchInputRef}
                type="text"
                placeholder={t("searchPlaceholder") || "Search"}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={isAr ? "font-arabic-body" : "font-body"}
              />

              {searchResults.length > 0 && (
                <div className="search-results">
                  {searchResults.map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      className="search-result-item"
                      onClick={() => goToProduct(p.id)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" />
                      <span className="search-result-name">
                        {isAr ? p.nameAr : p.name}
                      </span>
                      <span className="search-result-price">
                        {p.price.toLocaleString()} DA
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={closeSearch}
              className="search-close"
              aria-label="Close search"
            >
              ✕
            </button>
          </form>
        </div>
      )}

      {/* ---- mobile drawer: slides in over the page, doesn't navigate away ---- */}
      {menuOpen && (
        <div className="mobile-drawer-backdrop" onClick={closeDrawer} />
      )}
      {/* Arabic drawer opens from the right; English drawer opens from the
          left (".drawer-left" is applied for English/LTR only). */}
      <div
        id="mobile-drawer"
        className={`mobile-drawer ${menuOpen ? "open" : ""} ${!isAr ? "drawer-left" : ""}`}
        dir={isAr ? "rtl" : "ltr"}
        aria-hidden={!menuOpen}
      >
        <div className="mobile-drawer-header">
          <Logo height={36} />
          <div className="mobile-drawer-header-actions">
            <button
              type="button"
              className="lang-toggle"
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              aria-label="Toggle language"
            >
              <span className={`lang-option${lang === "ar" ? " active" : ""}`}>
                عربي
              </span>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span className={`lang-option${lang === "en" ? " active" : ""}`}>
                EN
              </span>
            </button>
            <button
              type="button"
              onClick={closeDrawer}
              className="icon-btn"
              aria-label="Close menu"
            >
              <IconClose />
            </button>
          </div>
        </div>

        <div className="mobile-drawer-links">
          {navLinks.map((link) => {
            if (link.dropdown) {
              const isGroupOpen = openDrawerGroup === link.key;
              return (
                <div key={link.key} className="mobile-drawer-group">
                  <button
                    type="button"
                    className={`mobile-drawer-group-toggle ${isAr ? "font-arabic" : "font-menu"}`}
                    style={{ textTransform: isAr ? "none" : "uppercase" }}
                    onClick={() =>
                      setOpenDrawerGroup(isGroupOpen ? null : link.key)
                    }
                    aria-expanded={isGroupOpen}
                  >
                    <span>{t(link.key)}</span>
                    <span
                      className={`mobile-drawer-chevron${isGroupOpen ? " open" : ""}`}
                    >
                      <ChevronDown />
                    </span>
                  </button>
                  <div
                    className={`mobile-drawer-submenu${isGroupOpen ? " open" : ""}`}
                  >
                    <Link
                      href={link.href}
                      onClick={closeDrawer}
                      className={`mobile-drawer-submenu-all ${isAr ? "font-arabic" : "font-menu"}`}
                    >
                      {t("footerShopAll")}
                    </Link>
                    {link.dropdown.map((item) => (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={closeDrawer}
                        className={isAr ? "font-arabic" : "font-menu"}
                      >
                        {t(item.key)}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={link.key}
                href={link.href}
                onClick={closeDrawer}
                className={isAr ? "font-arabic" : "font-menu"}
                style={{ textTransform: isAr ? "none" : "uppercase" }}
              >
                {t(link.key)}
              </Link>
            );
          })}
          <Link
            href="/cart"
            onClick={closeDrawer}
            className={isAr ? "font-arabic" : "font-menu"}
            style={{ textTransform: isAr ? "none" : "uppercase" }}
          >
            {t("cart")} ({cartCount})
          </Link>
        </div>
      </div>
    </>
  );
}
