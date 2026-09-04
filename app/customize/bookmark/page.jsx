import ProductCustomizer from "@/components/customize/ProductCustomizer";

export const metadata = { title: "Build Your Own Bookmark | Winote" };

export default function CustomizeBookmarkPage() {
  return <ProductCustomizer productKey="bookmark" />;
}
