import { Montserrat, Playfair_Display, Seaweed_Script } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { CartProvider } from "@/context/CartContext";
import SiteChrome from "@/components/SiteChrome";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-menu-google",
  display: "swap",
});

const playfairItalic = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["italic"],
  variable: "--font-playfair-italic",
  display: "swap",
});

const seaweedScript = Seaweed_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-seaweed-script",
  display: "swap",
});

export const metadata = {
  title: "Winote | Stationery Shop",
  description: "Curated stationery shop in Algeria",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/images/apple-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${montserrat.variable} ${playfairItalic.variable} ${seaweedScript.variable}`}
      >
        <LanguageProvider>
          <CartProvider>
            <SiteChrome>{children}</SiteChrome>
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
