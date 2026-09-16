"use client";

import { useState } from "react";
import HexColorInput from "@/components/admin/HexColorInput";

export default function ColorSwatchPicker({
  name = "swatches",
  initialColors = [],
}) {
  const [colors, setColors] = useState(initialColors);

  const updateColor = (i, value) => {
    const next = [...colors];
    next[i] = value;
    setColors(next);
  };

  const addColor = () => setColors([...colors, "#000000"]);
  const removeColor = (i) => setColors(colors.filter((_, idx) => idx !== i));

  return (
    <div className="admin-field">
      <label>Colors (optional)</label>
      <input type="hidden" name={name} value={colors.join(",")} />
      {colors.length === 0 && (
        <p style={{ color: "var(--muted)", fontSize: "0.85rem", margin: "0.2rem 0 0.6rem" }}>
          No colors — this product won't show a color picker on its page.
        </p>
      )}
      <div className="admin-swatch-list">
        {colors.map((c, i) => (
          <div key={i} className="admin-swatch-row">
            <HexColorInput
              value={c}
              onChange={(v) => updateColor(i, v)}
              label={`Color ${i + 1}`}
            />
            <button
              type="button"
              onClick={() => removeColor(i)}
              aria-label="Remove color"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="admin-btn secondary admin-swatch-add"
        onClick={addColor}
      >
        + Add color
      </button>
    </div>
  );
}
