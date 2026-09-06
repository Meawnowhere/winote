import { createClient } from "@/lib/supabase-server";
import FeedbackPageClient from "@/components/FeedbackPageClient";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const supabase = await createClient();
  const { data: photos, error } = await supabase
    .from("feedback_photos")
    .select("id, image_url, caption_en, caption_ar, created_at, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return <FeedbackPageClient photos={error ? [] : photos || []} />;
}
