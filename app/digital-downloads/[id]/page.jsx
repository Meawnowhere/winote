import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import DigitalProductDetail from "@/components/DigitalProductDetail";

export default async function DigitalProductPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("digital_products")
    .select("*")
    .eq("id", id)
    .single();

  if (!product) notFound();

  return <DigitalProductDetail product={product} />;
}
