"use client";

import { createClient } from "@/lib/supabase";

export async function fetchFeedbackPhotos() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("feedback_photos")
    .select("id, image_url, caption_en, caption_ar, created_at, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load feedback photos:", error.message);
    return [];
  }

  return data || [];
}
