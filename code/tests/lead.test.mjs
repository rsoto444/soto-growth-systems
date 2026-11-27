// Run: node --experimental-strip-types --test code/tests/lead.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { trimPayload, checkLead, buildSummary, escapeHtml } from "../../website/lib/lead.ts";

const good = () => ({
  form: "general_enquiry",
  name: "Ana Diaz",
  email: "ana@example.com",
  company_name: "Diaz Roofing",
  website: "diazroofing.com",
  phone: "(801) 555-0100",
  revenue_range: "$1M–$5M",
  help_topic: "Implementation options",
  growth_constraint: "Leads go cold after the first call.",
  privacy_consent: "yes",
});
const score = () => ({ form: "growth_leak_score", name: "Ana", email: "a@b.co", company_name: "Co", phone: "8015550100", privacy_consent: "yes" });

test("complete general enquiry passes", () => assert.equal(checkLead(trimPayload(good())).ok, true));

for (const key of ["name", "email", "company_name", "website", "phone", "revenue_range", "help_topic", "growth_constraint", "privacy_consent"]) {
  test(`general enquiry missing ${key} fails`, () => {
    const p = good();
    delete p[key];
    const r = checkLead(trimPayload(p));
    assert.equal(r.ok, false);
    assert.deepEqual(r.missing, [key]);
  });
}

test("blank-spaces value counts as missing after trim", () => assert.equal(checkLead(trimPayload({ ...good(), website: "   " })).ok, false));
test("short phone fails", () => assert.equal(checkLead({ ...good(), phone: "555-0100" }).ok, false));
// The browser asks for 10 characters; the server only drops an empty one, so a real lead is never lost over spacing.
test("short constraint still passes the server", () => assert.equal(checkLead({ ...good(), growth_constraint: "too short" }).ok, true));
test("score answers are in the summary", () => assert.match(buildSummary({ ...good(), form: "growth_leak_score", growth_leak_answers: "Follow-up: Rarely" }, "", "t").summary, /Answers: Follow-up: Rarely/));
test("privacy consent must be yes", () => assert.equal(checkLead({ ...good(), privacy_consent: "no" }).ok, false));
test("honeypot fails", () => {
  const r = checkLead({ ...good(), fax_number_2: "x" });
  assert.equal(r.ok, false);
  assert.equal(r.reason, "honeypot");
});
test("unticked SMS box still passes", () => {
  assert.equal(checkLead({ ...good(), sms_consent: "no" }).ok, true);
  assert.equal(checkLead(good()).ok, true);
});
test("trimPayload trims strings and keeps other values", () => {
  const r = trimPayload({ a: "  x ", b: 5, c: [1] });
  assert.deepEqual(r, { a: "x", b: 5, c: [1] });
});

test("score form: complete passes, SMS not needed", () => assert.equal(checkLead(score()).ok, true));
test("score form: missing phone fails with a plain sentence", () => {
  const p = score();
  p.phone = "123";
  const r = checkLead(p);
  assert.equal(r.ok, false);
  assert.match(r.message, /phone/);
  assert.match(r.message, /^Please fill in/);
});
test("score form: missing company and privacy named", () => {
  const p = score();
  delete p.company_name;
  delete p.privacy_consent;
  const r = checkLead(p);
  assert.deepEqual(r.missing, ["company_name", "privacy_consent"]);
});

test("summary has every field, ISO time, and skips consent wording", () => {
  const p = { ...good(), sms_consent: "no", sms_consent_text: "LEGAL WORDING", sms_consent_at: "" };
  const { summary } = buildSummary(p, "https://x.test/contact/", "2026-11-27T10:00:00.000Z");
  for (const line of [
    "Name: Ana Diaz", "Email: ana@example.com", "Phone: (801) 555-0100", "Company: Diaz Roofing", "Website: diazroofing.com",
    "Annual revenue: $1M–$5M", "How can we help: Implementation options", "Biggest growth constraint: Leads go cold after the first call.",
    "SMS consent: no", "Form: general_enquiry", "Page: https://x.test/contact/", "Submitted: 2026-11-27T10:00:00.000Z",
  ]) assert.ok(summary.split("\n").includes(line), `missing line: ${line}`);
  assert.ok(!summary.includes("LEGAL WORDING"));
});
test("score summary has score, label and answers, not the internal token", () => {
  const p = { ...score(), growth_leak_score: 42, growth_leak_label: "Leaking", growth_leak_top: "1. A\n2. B", growth_leak_answers: "RAW BLOB", prospect_ref: "tok" };
  const { summary } = buildSummary(p, "", "t");
  assert.ok(summary.includes("Score: 42"));
  assert.ok(summary.includes("Label: Leaking"));
  assert.ok(summary.includes("Answers: RAW BLOB"));
  assert.ok(!summary.includes("tok"));
});
test("summary_html escapes HTML and joins with <br>", () => {
  const p = { ...good(), name: '<script>alert("x")</script> & Co', growth_constraint: "line one\nline two" };
  const { summary_html } = buildSummary(p, "", "t");
  assert.ok(!summary_html.includes("<script>"));
  assert.ok(summary_html.includes("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; Co"));
  assert.ok(summary_html.includes("Name: ") && summary_html.includes("<br>Email: ana@example.com<br>"));
  assert.ok(summary_html.includes("line one<br>line two"));
  assert.equal(escapeHtml("a<b"), "a&lt;b");
});
