export async function sendDownloadEmail({ to, title, url }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Email is not configured yet (missing RESEND_API_KEY).");
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "Winote <onboarding@resend.dev>";
  if (!process.env.RESEND_FROM_EMAIL) {
    console.warn(
      "sendDownloadEmail: RESEND_FROM_EMAIL is not set, falling back to Resend's " +
        "sandbox address 'onboarding@resend.dev'. That address can only deliver to " +
        "the email you signed up to Resend with — it will fail for every real " +
        "customer email. Verify a domain in Resend and set RESEND_FROM_EMAIL to " +
        "an address on it (e.g. orders@yourdomain.com).",
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: String(to).trim().toLowerCase(),
      subject: `Your download: ${title}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="margin-bottom: 0.5rem;">Thanks for grabbing "${title}"!</h2>
          <p>Your file is ready — click below to download it.</p>
          <p style="margin: 1.5rem 0;">
            <a href="${url}" style="background:#14151a;color:#fff;padding:0.75rem 1.5rem;border-radius:6px;text-decoration:none;">
              Download now
            </a>
          </p>
          <p style="color:#767672;font-size:0.85rem;">— Winote</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error: ${errText}`);
  }

  return res.json();
}
