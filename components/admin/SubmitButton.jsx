"use client";

import { useFormStatus } from "react-dom";

// Server-action forms give zero visual feedback while they're submitting —
// especially slow when images are uploading. That silence is exactly why
// admins were clicking "Create product" repeatedly and ending up with the
// same product (and its images) inserted several times. This button reads
// the surrounding <form>'s pending state and disables + relabels itself the
// instant a submit starts, so a second click physically can't fire.
export default function SubmitButton({
  children,
  pendingLabel = "Saving…",
  className = "admin-btn",
  style,
  danger = false,
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={danger ? `${className} danger` : className}
      style={{ justifySelf: "start", ...style }}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
