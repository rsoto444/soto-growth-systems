// Run: node --test code/tests/ga4.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../..");
const layout = readFileSync(join(root, "website/app/layout.tsx"), "utf8");
const ga = readFileSync(join(root, "website/app/_components/GoogleAnalytics.tsx"), "utf8");

test("root layout includes the GA4 component once", () => {
  assert.equal(layout.split("<GoogleAnalytics").length - 1, 1);
  assert.match(layout, /G-H0L5JTRNLM/);
});

test("GA4 snippet uses the existing measurement ID and production hosts only", () => {
  assert.match(ga, /G-H0L5JTRNLM/);
  assert.match(ga, /sotogrowthsystems\.com/);
  assert.match(ga, /www\.sotogrowthsystems\.com/);
  assert.match(ga, /googletagmanager\.com\/gtag\/js\?id=/);
  assert.doesNotMatch(ga, /gtag\("event"/);
  assert.doesNotMatch(ga, /NEXT_PUBLIC_/);
});
