import { createClient } from "@/lib/supabase-server";
import DigitalDownloadsGrid from "@/components/DigitalDownloadsGrid";

export default async function DigitalDownloadsPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("digital_products")
    .select("*")
    .order("created_at", { ascending: false });

  return <DigitalDownloadsGrid products={products || []} />;
}
