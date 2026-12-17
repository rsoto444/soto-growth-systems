// Run: node --experimental-strip-types --test code/tests/spam.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { checkSpam, tooFast, RecentTracker, fingerprint } from "../../website/lib/spam.ts";

const lead = (over = {}) => ({
  name: "Pat Smith",
  email: "pat@example.com",
  phone: "(801) 555-0100",
  business: "Pat's Plumbing",
  website: "patsplumbing.com",
  service: "SEO & AI Search Optimization",
  message: "I need more calls from Provo.",
  form: "contact-growth-audit",
  ...over,
});

// The real message that reached the inbox on Thursday 17 December 2026.
const REVIEW_SELLER =
  "Hello, I saw your business on Google Maps. I can help you increase your sales by posting positive and genuine reviews on your Google page. If you'd like to get reviews on your business page, please contact us below. I typically offer the following services: Google Reviews Facebook Reviews Trustpilot Reviews TripAdvisor Reviews HomeAdvisor Reviews Reviews on any other business page # (I can quickly remove negative reviews/comments from your Google page) # (I also provide FB followers and likes on all your social media platforms) Our service agreement guarantees that any review removed in error will be republished free of charge. For any page review , please click/tap my WhatsApp link/number or email me at the contact information below: Whats app: https://wa.me/+8801621663841 Email:oleweber120@gmail.com Thanks";

test("the real review-seller message is dropped", () => {
  const v = checkSpam(lead({ name: "Burnaby", phone: "+880 1621-663841", message: REVIEW_SELLER }));
  assert.equal(v.spam, true);
});

test("the review-seller is dropped even with the WhatsApp link and foreign phone removed", () => {
  const msg = REVIEW_SELLER.replace(/Whats app: \S+/, "");
  const v = checkSpam(lead({ message: msg }));
  assert.equal(v.spam, true);
  assert.notEqual(v.reason, "messaging-link");
});

const SPAM = {
  "web design pitch":
    "Hi, I am a web developer. We offer affordable website design services and SEO services. Reply for our portfolio and price list.",
  "guest post pitch": "Hello, I would like to publish a guest post on your site. We can provide high quality content. What is your price?",
  "backlink seller": "We sell backlinks from DA 70 sites at the best price. Contact us for the list.",
  "link dump": "Check these out http://a.example http://b.example http://c.example",
  "telegram": "Great offer, message on t.me/bestdeals",
  "cyrillic": "Здравствуйте, предлагаем продвижение вашего сайта в поисковых системах недорого",
};
for (const [name, message] of Object.entries(SPAM)) {
  test(`spam dropped: ${name}`, () => assert.equal(checkSpam(lead({ message })).spam, true));
}

const REAL = {
  "short": "I need more calls from Provo.",
  "wants reviews": "We are a roofing company in Orem. We want more Google reviews and to rank higher on Google Maps. Please call me.",
  "saw your site": "I saw your website and I'd like help with SEO for my HVAC business. What does it cost?",
  "asks about services": "Do you offer SEO services for dentists? We need an affordable plan. Our website is slow.",
  "asks for a quote": "Can I get a quote for a website redesign and Google Business Profile management?",
  "has one link": "Here is our current site https://patsplumbing.com - it gets no leads. Can you help?",
  "wants 5 star reviews": "We want more 5 star reviews on Google and more positive reviews overall. Please contact me at 801-555-0100.",
  "bad reviews": "We got a couple of negative reviews last month and calls dropped. How do we recover?",
  "french canadian": "Bonjour, nous avons une entreprise de plomberie à Montréal et nous cherchons de l'aide pour le référencement local.",
  "social": "We need someone to manage our Facebook and Instagram. We have about 400 followers and want more local customers.",
  "long and detailed":
    "We run a family plumbing business in Provo and Orem with three trucks. Our website was built in 2015 and we get almost no calls from it. Most of our work comes from word of mouth and a couple of builders. My son says we should show up on Google Maps when people search for a plumber near them, but we are on page two. We tried a company in Salt Lake two years ago and paid for six months with nothing to show for it, so we are careful. I would like to understand what you would do differently, how long it takes before the phone rings more, and what it costs each month. We can talk any weekday after 3pm. Thank you for your time.",
};
for (const [name, message] of Object.entries(REAL)) {
  test(`real lead kept: ${name}`, () => assert.equal(checkSpam(lead({ message })).spam, false));
}

test("a Canadian or US number with +1 is not foreign", () => {
  assert.equal(checkSpam(lead({ phone: "+1 604-555-0100" })).score, 0);
  assert.equal(checkSpam(lead({ phone: "+44 20 7946 0958" })).score, 1);
});

test("tooFast: under 3 seconds is dropped, missing is not", () => {
  assert.equal(tooFast("450"), true);
  assert.equal(tooFast("3000"), false);
  assert.equal(tooFast("45000"), false);
  assert.equal(tooFast(undefined), false);
  assert.equal(tooFast(""), false);
  assert.equal(tooFast("abc"), false);
});

test("RecentTracker limits per key inside the window and forgets after it", () => {
  let now = 0;
  const t = new RecentTracker(1000, 2, () => now);
  assert.equal(t.over("a"), false);
  assert.equal(t.over("a"), false);
  assert.equal(t.over("a"), true);
  assert.equal(t.over("b"), false);
  now = 5000;
  assert.equal(t.over("a"), false);
});

test("fingerprint ignores case and spacing", () => {
  assert.equal(fingerprint(lead({ email: "PAT@example.com", message: "Hi   there" })), fingerprint(lead({ message: "hi there" })));
});
