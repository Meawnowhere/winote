"use client";

import { useEffect, useState } from "react";

export default function ImageUploadPicker({
  name = "images",
  label = "Images",
}) {
  const [previews, setPreviews] = useState([]);

  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)),
    [previews],
  );

  const handleChange = (e) => {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    const files = Array.from(e.target.files || []);
    const next = files.map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    setPreviews(next);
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
          {previews.length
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
