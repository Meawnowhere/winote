"use client";

import { useEffect, useState } from "react";

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function normalize(raw) {
  const v = raw.trim();
  return v.startsWith("#") ? v : `#${v}`;
}

// Two modes:
//  - uncontrolled: pass `name` + `defaultValue`, reads out via a hidden input
//    (for plain <form action={...}> server actions)
//  - controlled: pass `value` + `onChange(hex)` (for client state, e.g. a
//    list of swatches the parent owns)
export default function HexColorInput({
  name,
  value,
  defaultValue = "#000000",
  onChange,
  label,
}) {
  const controlled = value !== undefined && typeof onChange === "function";
  const [internalHex, setInternalHex] = useState(defaultValue);
  const hex = controlled ? value : internalHex;
  const [text, setText] = useState(hex);

  // Keep the text field in sync if the color changes from elsewhere (the
  // swatch itself, or a controlled value update from the parent).
  useEffect(() => {
    setText(hex);
  }, [hex]);

  const apply = (nextHex) => {
    if (controlled) onChange(nextHex);
    else setInternalHex(nextHex);
  };

  const commit = (raw) => {
    if (!raw) return;
    const normalized = normalize(raw);
    if (HEX_RE.test(normalized)) {
      apply(normalized);
    } else {
      // Invalid entry — snap the text back to the last valid color instead
      // of silently keeping a color no one actually chose.
      setText(hex);
    }
  };

  return (
    <div className="admin-hex-input">
      <input
        type="color"
        value={hex}
        onChange={(e) => apply(e.target.value)}
        aria-label={label || "Pick a color"}
      />
      <input
        type="text"
        className="admin-hex-text"
        value={text}
        placeholder="#bd684b"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault(); // don't submit the surrounding form
            commit(text);
          }
        }}
        onBlur={() => commit(text)}
        aria-label={
          label ? `Type a hex code for ${label}` : "Type a hex color code"
        }
      />
      {name && <input type="hidden" name={name} value={hex} />}
    </div>
  );
}
