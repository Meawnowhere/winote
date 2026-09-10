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

// Used on the digital-only checkout screen — unlike requestFreeDownload,
// this doesn't reject items with a price, since by the time someone is on
// that screen they've already gone through checkout for the item (free or
// paid). This is what actually delivers the file.
export async function sendDigitalOrderEmail(productId, email) {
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

  try {
    await sendDownloadEmail({
      to: email,
      title: product.title_en,
      url: product.file_url,
    });
    return { success: true };
  } catch (err) {
    console.error("sendDigitalOrderEmail: sendDownloadEmail failed:", err);
    return {
      error: "Could not send the email right now. Please try again shortly.",
    };
  }
}
