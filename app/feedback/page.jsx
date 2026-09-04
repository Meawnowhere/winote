import { createClient } from "@/lib/supabase-server";
import FeedbackGallery from "@/components/FeedbackGallery";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const supabase = await createClient();
  const { data: photos, error } = await supabase
    .from("feedback_photos")
    .select("id, image_url, caption_en, caption_ar, created_at, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <main className="feedback-page">
      <section className="feedback-page__intro">
        <p className="feedback-page__eyebrow">Winote community</p>
        <h1>Feedback, kept close.</h1>
        <p>
          A collection of little moments shared by the people who fill their
          days with Winote.
        </p>
      </section>
      <div className="feedback-page__gallery">
        <FeedbackGallery photos={error ? [] : photos || []} />
      </div>
    </main>
  );
}
