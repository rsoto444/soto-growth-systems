// Pure helpers for /api/lead: trimming, required-field checks, SMS consent
// proof, and the readable summary sent to GoHighLevel. No I/O, so it can be
// tested with plain Node.
export type Payload = Record<string, unknown>;

export type LeadCheck =
  | { ok: true }
  | { ok: false; reason: "honeypot" | "missing"; missing: string[]; message: string };

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const digits = (v: unknown) => str(v).replace(/\D/g, "");

// Returns a copy with every string value trimmed.
export function trimPayload(payload: Payload): Payload {
  const out: Payload = {};
  for (const [k, v] of Object.entries(payload)) out[k] = typeof v === "string" ? v.trim() : v;
  return out;
}

// Required fields of the General Enquiry form, with the plain name used in messages.
const GENERAL_REQUIRED: { key: string; label: string; ok: (p: Payload) => boolean }[] = [
  { key: "name", label: "name", ok: (p) => !!str(p.name) },
  { key: "email", label: "email", ok: (p) => !!str(p.email) },
  { key: "company_name", label: "company", ok: (p) => !!str(p.company_name) },
  { key: "website", label: "website", ok: (p) => !!str(p.website) },
  { key: "phone", label: "phone number (at least 10 digits)", ok: (p) => digits(p.phone).length >= 10 },
  { key: "revenue_range", label: "annual revenue range", ok: (p) => !!str(p.revenue_range) },
  { key: "help_topic", label: "how we can help", ok: (p) => !!str(p.help_topic) },
  { key: "growth_constraint", label: "biggest growth constraint", ok: (p) => str(p.growth_constraint).length > 0 },
  { key: "privacy_consent", label: "privacy consent", ok: (p) => str(p.privacy_consent) === "yes" },
];

// The Growth Leak Score contact step. SMS consent is deliberately not here.
const SCORE_REQUIRED: { key: string; label: string; ok: (p: Payload) => boolean }[] = [
  { key: "name", label: "name", ok: (p) => !!str(p.name) },
  { key: "email", label: "email", ok: (p) => !!str(p.email) },
  { key: "company_name", label: "company", ok: (p) => !!str(p.company_name) },
  { key: "phone", label: "phone number (at least 10 digits)", ok: (p) => digits(p.phone).length >= 10 },
  { key: "privacy_consent", label: "privacy consent", ok: (p) => str(p.privacy_consent) === "yes" },
];

const list = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

// Expects a trimmed payload. Forms with no rules here (none today) pass.
export function checkLead(payload: Payload): LeadCheck {
  if (str(payload.fax_number_2)) return { ok: false, reason: "honeypot", missing: [], message: "Spam trap filled in." };
  const rules = payload.form === "general_enquiry" ? GENERAL_REQUIRED : payload.form === "growth_leak_score" ? SCORE_REQUIRED : null;
  if (!rules) return { ok: true };
  const failed = rules.filter((r) => !r.ok(payload));
  if (!failed.length) return { ok: true };
  return {
    ok: false,
    reason: "missing",
    missing: failed.map((r) => r.key),
    message: `Please fill in your ${list(failed.map((r) => r.label))}.`,
  };
}

const LABELS: [string, string][] = [
  ["name", "Name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["company_name", "Company"],
  ["website", "Website"],
  ["revenue_range", "Annual revenue"],
  ["help_topic", "How can we help"],
  ["growth_constraint", "Biggest growth constraint"],
  ["growth_leak_score", "Score"],
  ["growth_leak_label", "Label"],
  ["growth_leak_top", "Top leaks"],
  ["growth_leak_answers", "Answers"],
  ["privacy_consent", "Privacy consent"],
  ["sms_consent", "SMS consent"],
  ["sms_consent_at", "SMS consent time"],
  ["sms_informational_consent", "Informational SMS consent"],
  ["sms_informational_consent_at", "Informational SMS consent time"],
  ["sms_marketing_consent", "Marketing SMS consent"],
  ["sms_marketing_consent_at", "Marketing SMS consent time"],
];
const SHOWN_FIRST = new Set(LABELS.map(([k]) => k));
// Never in the summary: raw blobs, legal wording, internal tokens, plumbing.
const SKIP = new Set([
  "form", "page", "source", "summary", "summary_html", "fax_number_2", "fs_e",
  "growth_leak_detail", "sms_consent_text", "sms_informational_consent_text",
  "sms_marketing_consent_text", "prospect_ref",
]);

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Expects the payload after consent proof is added. `page` is the referring page.
export function buildSummary(payload: Payload, page: string, submittedAt: string): { summary: string; summary_html: string } {
  const rows: [string, string][] = [];
  const present = (k: string) => k in payload;
  for (const [key, label] of LABELS) {
    if (!present(key) && !["name", "email", "phone", "company_name"].includes(key)) continue;
    rows.push([label, str(payload[key]) || "Not provided"]);
  }
  for (const [key, value] of Object.entries(payload)) {
    if (SHOWN_FIRST.has(key) || SKIP.has(key)) continue;
    rows.push([key, str(value) || "Not provided"]);
  }
  rows.push(["Form", str(payload.form)], ["Page", page || "Not provided"], ["Submitted", submittedAt]);
  return {
    summary: rows.map(([l, v]) => `${l}: ${v}`).join("\n"),
    summary_html: rows.map(([l, v]) => `${escapeHtml(l)}: ${escapeHtml(v).replace(/\r?\n/g, "<br>")}`).join("<br>"),
  };
}
