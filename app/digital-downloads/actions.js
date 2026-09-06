"use server";

import { createClient } from "@/lib/supabase-server";
import { sendDownloadEmail } from "@/lib/resend";

export async function requestFreeDownload(productId, email) {
  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  const supabase = await createClient();
  const { data: product } = await supabase
    .from("digital_products")
    .select("*")
    .eq("id", productId)
    .single();

  if (!product) return { error: "This item could not be found." };
  if (product.price > 0) return { error: "This item is not free." };

  try {
    await sendDownloadEmail({
      to: email,
      title: product.title_en,
      url: product.file_url,
    });
    return { success: true };
  } catch (err) {
    console.error("requestFreeDownload: sendDownloadEmail failed:", err);
    return {
      error: "Could not send the email right now. Please try again shortly.",
    };
  }
}
