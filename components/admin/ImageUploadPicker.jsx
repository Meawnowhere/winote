"use client";

import { useState } from "react";

// Uploads were slow on some devices even on the same connection because
// phone cameras produce huge originals (a modern phone photo is easily
// 4000×3000px and 5-15MB) and we were sending that raw file straight to
// Supabase storage with no resizing. This shrinks anything oversized down
// to a normal web size (long edge capped, moderate JPEG/WebP quality)
// entirely in the browser before it's ever sent over the network, so the
// upload itself has far less data to push regardless of connection speed.
const MAX_DIMENSION = 1920;
const JPEG_QUALITY = 0.82;
const SKIP_IF_UNDER_BYTES = 600 * 1024; // already small enough, leave as-is

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => resolve({ img, url });
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function compressImage(file) {
  // Skip formats a canvas can't reliably re-encode, and files that are
  // already small — no point re-processing those.
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif" ||
    file.size <= SKIP_IF_UNDER_BYTES
  ) {
    return file;
  }

  try {
    const { img, url } = await loadImage(file);
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(img.width, img.height),
    );
    // Already small enough dimension-wise — only huge file size would
    // have gotten it here, and re-encoding won't help much; skip it.
    if (scale === 1 && file.size <= SKIP_IF_UNDER_BYTES * 3) {
      URL.revokeObjectURL(url);
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    // Keep PNG as PNG (in case it needs transparency); everything else
    // gets re-encoded as JPEG, which is far smaller for photos.
    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, outputType, JPEG_QUALITY),
    );
    if (!blob || blob.size >= file.size) return file; // didn't actually help

    const newName =
      outputType === "image/jpeg" && !/\.(jpe?g)$/i.test(file.name)
        ? file.name.replace(/\.[^.]+$/, "") + ".jpg"
        : file.name;

    return new File([blob], newName, { type: outputType });
  } catch {
    // Any decoding failure (e.g. an unsupported HEIC that slipped through)
    // just falls back to uploading the original file untouched.
    return file;
  }
}

export default function ImageUploadPicker({
  name = "images",
  label = "Images",
}) {
  const [previews, setPreviews] = useState([]);
  const [processing, setProcessing] = useState(false);

  const handleChange = async (e) => {
    const input = e.target;
    const files = Array.from(input.files || []);
    if (!files.length) {
      setPreviews([]);
      return;
    }

    setProcessing(true);
    const compressed = await Promise.all(files.map(compressImage));
    setProcessing(false);

    // Swap the input's file list for the compressed versions so the form
    // submission (and any server action reading this input) sends the
    // smaller files instead of the original, untouched ones.
    if (typeof DataTransfer !== "undefined") {
      const dataTransfer = new DataTransfer();
      compressed.forEach((file) => dataTransfer.items.add(file));
      input.files = dataTransfer.files;
    }

    setPreviews(
      compressed.map((file) => ({
        url: URL.createObjectURL(file),
        name: file.name,
      })),
    );
  };

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-dropzone">
        <input
          type="file"
          name={name}
          accept="image/*"
          multiple
          onChange={handleChange}
        />
        <span>
          {processing
            ? "Optimizing images…"
            : previews.length
              ? `${previews.length} image${previews.length > 1 ? "s" : ""} selected`
              : "Drop images or click to upload — you can select several at once"}
        </span>
      </div>

      {previews.length > 0 && (
        <div className="admin-image-strip">
          {previews.map((p, i) => (
            <div
              key={i}
              className="admin-image-thumb admin-image-thumb-preview"
            >
              <img src={p.url} alt={p.name} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
