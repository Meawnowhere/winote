"use client";

import { createClient } from "@/lib/supabase";

// Customer-uploaded customization photos (poster/frame/bookmark artwork,
// notebook cover images) go here. Storing a public URL in the cart instead
// of a raw base64 data: URI keeps cart items tiny — large embedded photos
// were blowing past the browser's localStorage quota (~5MB on Safari),
// which silently dropped the whole cart save and made the item's image
// vanish after a refresh.
const BUCKET = "customer-uploads";

export async function uploadCustomImage(blob, { folder = "custom" } = {}) {
  const supabase = createClient();
  const ext = blob.type === "image/png" ? "png" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    cacheControl: "31536000",
    upsert: false,
    contentType: blob.type || "image/jpeg",
  });

  if (error) {
    throw new Error(
      `Could not upload image (bucket "${BUCKET}"): ${error.message}`,
    );
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

// Resizes/compresses an image file in the browser and returns both a Blob
// (to upload) and an instant local preview URL (to show immediately,
// without waiting on the network).
export function compressImageToBlob(file, maxSide = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(file);
    const draw = (image) => {
      const scale = Math.min(
        1,
        maxSide / Math.max(image.width, image.height),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d", { alpha: false });
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(sourceUrl);
          image.close?.();
          if (!blob) {
            reject(new Error("Could not process image"));
            return;
          }
          resolve({ blob, previewUrl: URL.createObjectURL(blob) });
        },
        "image/jpeg",
        quality,
      );
    };

    if ("createImageBitmap" in window) {
      createImageBitmap(file).then(draw).catch((error) => {
        URL.revokeObjectURL(sourceUrl);
        reject(error);
      });
      return;
    }

    const image = new Image();
    image.onerror = (error) => {
      URL.revokeObjectURL(sourceUrl);
      reject(error);
    };
    image.onload = () => draw(image);
    image.src = sourceUrl;
  });
}
