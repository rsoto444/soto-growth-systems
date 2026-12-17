import { NextResponse } from "next/server";
import { site } from "@/lib/site.config";
import { SMS_CONSENT_TEXT } from "@/lib/enquiry-form";
import { buildSummary, checkLead, trimPayload } from "@/lib/lead";
import { checkSpam, fingerprint, RecentTracker, tooFast, type LeadFields } from "@/lib/spam";
import { emailBlockedSubmission } from "@/lib/spam-alert";

// Spam never reaches GoHighLevel. A dropped enquiry still gets the normal
// thank-you page, so the sender learns nothing, and is written to the log
// (and to SPAM_LOG_WEBHOOK_URL when that is set) so a wrongly dropped lead can be found.
const TEN_MINUTES = 10 * 60 * 1000;
const perSender = new RecentTracker(TEN_MINUTES, 3); // 3 enquiries per address every 10 minutes
const repeats = new RecentTracker(TEN_MINUTES, 1); // the same enquiry from the same email, once
const text = (v: unknown) => (typeof v === "string" ? v : "");

async function logDrop(reason: string, f: LeadFields, form: unknown, ip: string, page: string) {
  const entry = { dropped: reason, form: text(form), ...f, message: (f.message ?? "").slice(0, 600), page, ip, at: new Date().toISOString() };
  console.warn("[lead-dropped]", JSON.stringify(entry));
  await emailBlockedSubmission("sotogrowthsystems.com", reason, entry);
  const hook = process.env.SPAM_LOG_WEBHOOK_URL;
  if (!hook) return;
  try {
    await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry), signal: AbortSignal.timeout(4000) });
  } catch {
    // The log is a convenience. Never let it break the form.
  }
}

// Every form on this site posts here; this forwards the lead to the SGS
// GoHighLevel inbound webhook (LEAD_WEBHOOK_URL). Until the webhook is set,
// submissions return a clear error instead of vanishing.
// The Growth Leak Score posts JSON and waits for a yes/no so it can reveal the
// score; every other form posts normally and lands on /thank-you/.
export async function POST(request: Request) {
  const isJson = (request.headers.get("content-type") ?? "").includes("application/json");
  const payload: Record<string, unknown> = trimPayload(isJson ? await request.json() : Object.fromEntries((await request.formData()).entries()));
  const done = () => (isJson ? NextResponse.json({ ok: true }) : NextResponse.redirect(new URL("/thank-you/", request.url), 303));

  // Spam trap: a hidden "fax_number_2" field people never see. Bot posts, and
  // posts with no usable email, get the normal thank-you page but go nowhere.
  const email = String(payload.email ?? "").trim();
  const check = checkLead(payload);
  if (!check.ok && check.reason === "honeypot") return done();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return isJson ? NextResponse.json({ ok: false, error: "A valid email is required." }, { status: 400 }) : done();
  }
  // Required fields. The General Enquiry form enforces them in the browser, so
  // only bots and scripts land here: quiet thank-you, nothing forwarded. The
  // score form gets a plain sentence it shows to the person.
  if (!check.ok) {
    return payload.form === "growth_leak_score" ? NextResponse.json({ ok: false, error: check.message }, { status: 400 }) : done();
  }
  delete payload.fax_number_2;

  // Spam checks. The sales-pitch filter runs on every form. The timer, the send
  // limit and the repeat block apply to the General Enquiry form only: the score
  // form has no free-text box and people do retake it.
  const elapsed = text(payload.fs_e);
  delete payload.fs_e;
  const isEnquiry = payload.form === "general_enquiry";
  const fields: LeadFields = {
    name: text(payload.name),
    email: text(payload.email),
    phone: text(payload.phone),
    business: text(payload.company_name),
    message: text(payload.growth_constraint),
  };
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  let drop = "";
  if (isEnquiry && tooFast(elapsed)) drop = "too-fast";
  if (!drop) {
    // Owners describe their own business here ("we offer...", "our prices..."), which
    // sounds a little like selling, so this form needs one more signal than the default.
    const verdict = checkSpam(fields, 4);
    if (verdict.spam) drop = `content:${verdict.reason}`;
  }
  if (!drop && isEnquiry && ip !== "unknown" && perSender.over(ip)) drop = "rate-limit";
  if (!drop && isEnquiry && repeats.over(fingerprint(fields))) drop = "duplicate";
  if (drop) {
    await logDrop(drop, fields, payload.form, ip, request.headers.get("referer") ?? "");
    return done();
  }

  // SMS consent proof for forms with the SMS box: an unticked box sends
  // nothing, so record "no". Keep the exact wording and time with every lead.
  if (payload.form === "general_enquiry" || payload.form === "growth_leak_score") {
    const smsConsent = payload.sms_consent === "yes" ? "yes" : "no";
    Object.assign(payload, {
      sms_consent: smsConsent,
      sms_consent_text: smsConsent === "yes" ? SMS_CONSENT_TEXT : "",
      sms_consent_at: smsConsent === "yes" ? new Date().toISOString() : "",
    });
  }

  // Personal score links from the prospecting console: keep the structured
  // top-three for the console, out of the GoHighLevel payload.
  const detail = payload.growth_leak_detail;
  delete payload.growth_leak_detail;

  if (!site.leadWebhook) {
    return NextResponse.json({ ok: false, error: "Lead webhook not connected. Set LEAD_WEBHOOK_URL." }, { status: 503 });
  }

  const page = request.headers.get("referer") ?? "";
  const res = await fetch(site.leadWebhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, ...buildSummary(payload, page, new Date().toISOString()), source: "website", page }),
  });
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: `Webhook responded ${res.status}` }, { status: 502 });
  }
  if (payload.form === "growth_leak_score" && payload.prospect_ref) await sendToConsole(payload, detail);
  return done();
}

// Attaches a finished score to the prospect whose personal link was used, in
// the prospecting console (prospecting.sotogrowthsystems.com). Never blocks the
// lead: GoHighLevel already has it, so a console hiccup only loses the link-up.
async function sendToConsole(payload: Record<string, unknown>, detail: unknown) {
  const url = process.env.CONSOLE_GROWTH_LEAK_URL;
  const secret = process.env.GROWTH_LEAK_SECRET;
  if (!url || !secret) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-sgs-secret": secret },
      body: JSON.stringify({
        token: String(payload.prospect_ref),
        score: Number(payload.growth_leak_score),
        label: payload.growth_leak_label,
        top: Array.isArray(detail) ? detail : [],
        answers: payload.growth_leak_answers,
        name: payload.name,
        email: payload.email,
        company: payload.company_name,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {}
}
