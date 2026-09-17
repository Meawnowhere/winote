"use client";

import { useRef, useState } from "react";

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

  const inputRef = useRef(null);

  // Re-sync the file input's FileList to match `previews`' current order,
  // so the order the admin sees on screen — cover first — is the order the
  // server action receives and saves as sort_order.
  const syncInput = (files) => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer === "undefined") return;
    const dataTransfer = new DataTransfer();
    files.forEach((file) => dataTransfer.items.add(file));
    input.files = dataTransfer.files;
  };

  const handleChange = async (e) => {
    const input = e.target;
    // A file input's picker REPLACES its whole file list every time you
    // open it — it doesn't add to what was already there. That's why
    // picking more images was wiping out the ones already chosen: we were
    // treating input.files as the full set instead of just this pick.
    // Fix: treat it as new files to add, and merge them into what's
    // already in `previews` instead of overwriting it.
    const newFiles = Array.from(input.files || []);
    if (!newFiles.length) return; // dialog cancelled — keep what's already picked

    setProcessing(true);
    const compressed = await Promise.all(newFiles.map(compressImage));
    setProcessing(false);

    setPreviews((current) => {
      const merged = [
        ...current,
        ...compressed.map((file) => ({
          url: URL.createObjectURL(file),
          name: file.name,
          file,
        })),
      ];
      // Swap the input's file list for the full merged set (existing +
      // newly compressed) so the form submission sends everything picked
      // so far, not just the latest pick.
      syncInput(merged.map((p) => p.file));
      return merged;
    });
  };

  const reorder = (from, to) => {
    setPreviews((current) => {
      if (to < 0 || to >= current.length) return current;
      const next = current.slice();
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      syncInput(next.map((p) => p.file));
      return next;
    });
  };

  const makeCover = (index) => reorder(index, 0);
  const moveLeft = (index) => reorder(index, index - 1);
  const moveRight = (index) => reorder(index, index + 1);
  const removePreview = (index) => {
    setPreviews((current) => {
      const next = current.filter((_, i) => i !== index);
      syncInput(next.map((p) => p.file));
      return next;
    });
  };

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-dropzone">
        <input
          ref={inputRef}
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
              ? `${previews.length} image${previews.length > 1 ? "s" : ""} selected — first one is the cover`
              : "Drop images or click to upload — you can select several at once"}
        </span>
      </div>

      {previews.length > 0 && (
        <div className="admin-image-strip">
          {previews.map((p, i) => (
            <div
              key={p.url}
              className="admin-image-thumb admin-image-thumb-preview"
            >
              <img src={p.url} alt={p.name} />
              {i === 0 ? (
                <span className="admin-image-cover-badge">Cover</span>
              ) : (
                <span className="admin-image-order-badge">{i + 1}</span>
              )}
              <div className="admin-image-thumb-actions">
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => makeCover(i)}
                    title="Make cover"
                  >
                    ★
                  </button>
                )}
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => moveLeft(i)}
                    title="Move earlier"
                  >
                    ‹
                  </button>
                )}
                {i < previews.length - 1 && (
                  <button
                    type="button"
                    onClick={() => moveRight(i)}
                    title="Move later"
                  >
                    ›
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removePreview(i)}
                  title="Remove"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
