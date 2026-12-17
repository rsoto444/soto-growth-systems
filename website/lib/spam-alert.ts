// Emails a copy of each blocked (spam) form submission, so a real lead that was
// blocked by mistake can still be found. Sent through Resend (https://resend.com).
// The subject always starts with "[Blocked form spam]" so a Gmail filter can file
// these under their own label and keep them out of the inbox.
//
// Every value comes from environment variables, read here on the server:
//   RESEND_API_KEY    the Resend API key (secret)
//   SPAM_ALERT_TO     who receives the copy (comma-separated for several)
//   SPAM_ALERT_FROM   the sender, on a domain verified in Resend
// If any of them is missing, nothing is sent. It never throws and never changes
// what the visitor sees. At most 30 emails an hour per server, so a bot flood
// cannot fill the inbox or run up the Resend bill.

const RESEND_URL = "https://api.resend.com/emails";
const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 30;
const sent: number[] = [];

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function emailBlockedSubmission(site: string, reason: string, entry: Record<string, unknown>): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = (process.env.SPAM_ALERT_TO ?? process.env.ALERT_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const from = (process.env.SPAM_ALERT_FROM ?? process.env.ALERT_FROM_EMAIL)?.trim();
  if (!apiKey || !to.length || !from) return;

  const now = Date.now();
  while (sent.length && now - sent[0] > HOUR) sent.shift();
  if (sent.length >= MAX_PER_HOUR) return;
  sent.push(now);

  const name = String(entry.name ?? "").slice(0, 80) || "unknown sender";
  const lines = Object.entries(entry)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${String(v)}`);
  const intro = `A form submission on ${site} was blocked as spam and was NOT sent to GoHighLevel.`;
  const footer = "If this was a real person, contact them by hand. Nothing else is needed.";
  const text = [intro, `Reason: ${reason}`, "", ...lines, "", footer].join("\n");
  const html =
    `<p>${escapeHtml(intro)}</p><p><strong>Reason:</strong> ${escapeHtml(reason)}</p>` +
    `<pre style="font-family:monospace;white-space:pre-wrap">${escapeHtml(lines.join("\n"))}</pre>` +
    `<p>${escapeHtml(footer)}</p>`;

  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: `[Blocked form spam] ${site}: ${name}`, text, html }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`[spam-alert] Resend answered ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
  } catch (err) {
    console.error("[spam-alert] Resend unreachable:", String(err));
  }
}
