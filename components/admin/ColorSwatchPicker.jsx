"use client";

import { useState } from "react";

export default function ColorSwatchPicker({
  name = "swatches",
  initialColors = [],
}) {
  const [colors, setColors] = useState(
    initialColors.length ? initialColors : ["#000000"],
  );

  const updateColor = (i, value) => {
    const next = [...colors];
    next[i] = value;
    setColors(next);
  };

  const addColor = () => setColors([...colors, "#000000"]);
  const removeColor = (i) => setColors(colors.filter((_, idx) => idx !== i));

  return (
    <div className="admin-field">
      <label>Colors</label>
      <input type="hidden" name={name} value={colors.join(",")} />
      <div className="admin-swatch-list">
        {colors.map((c, i) => (
          <div key={i} className="admin-swatch-row">
            <input
              type="color"
              value={c}
              onChange={(e) => updateColor(i, e.target.value)}
              aria-label={`Color ${i + 1}`}
            />
            <span className="admin-swatch-hex">{c.toUpperCase()}</span>
            {colors.length > 1 && (
              <button
                type="button"
                onClick={() => removeColor(i)}
                aria-label="Remove color"
              >
                ×
              </button>
            )}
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
