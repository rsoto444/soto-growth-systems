// Spam scoring for the lead forms. Pure functions, no I/O, so they run in plain Node tests.
//
// The honeypot in lead.ts stops simple bots. This file stops the other kind: a person
// (or a script driving a real browser) who fills in every field and pastes a sales pitch.
// A real lead asks for help. A spammer sells something. So we score "seller" signals and
// drop the submission once it reaches the threshold. A few signals are strong enough to
// drop on their own.

export type LeadFields = Record<string, string | undefined>;

export type SpamVerdict = { spam: false; score: number } | { spam: true; reason: string; score: number };

export const SPAM_THRESHOLD = 3;

/** Fastest a person can plausibly fill in 7 required fields, in milliseconds. */
export const MIN_FILL_MS = 3000;

const MESSAGING_LINK = /\b(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|t\.me|telegram\.me|telegram\.dog)\b/i;
const LINK = /(https?:\/\/|www\.)\S+/gi;

const REVIEW_PLATFORMS = ["google", "facebook", "trustpilot", "tripadvisor", "homeadvisor", "yelp", "glassdoor", "sitejabber"];

// One point per group that matches, however many phrases inside the group match.
const SIGNALS: Array<{ name: string; points: number; re: RegExp }> = [
  {
    // First-person selling: "I can help you", "we offer", "our services".
    name: "seller-voice",
    points: 1,
    re: /\b(i|we)\s+(can|will|could|also|typically|usually|currently)\s+(quickly\s+)?(help|offer|provide|sell|post|deliver|increase|boost|remove|get\s+you|build|design|develop|rank)\b|\b(i|we)\s+(offer|provide|sell|specialize|specialise)\b|\b(our|my)\s+(services?|packages?|prices?|rates?|portfolio|price\s+list)\b/i,
  },
  {
    // Cold-pitch opener: "I saw your business on Google Maps".
    name: "pitch-opener",
    points: 1,
    re: /\bi\s+(just\s+)?(saw|found|visited|noticed|came\s+across|was\s+looking\s+at|checked)\s+your\s+(business|website|site|page|company|profile|listing|store)\b/i,
  },
  {
    // A lead waits to be contacted. A spammer tells you to contact them.
    name: "contact-me",
    points: 1,
    re: /\b(contact|reach|message|email|whatsapp|ping|dm)\s+(me|us)\b|\b(click|tap)\b[^.]{0,30}\b(link|number|here|below)\b|\breply\s+(to\s+)?(this|me|for)\b/i,
  },
  {
    // Things nobody books a Growth Audit to say.
    name: "junk-offer",
    points: 2,
    re: /\bremove\s+(the\s+|your\s+|any\s+)?negative\s+(reviews?|comments?)\b|\b(followers|likes|subscribers|views)\s*(and|&|,|\/)\s*(followers|likes|subscribers|views)\b|\bguest\s+post(s|ing)?\b|\bsponsored\s+(post|article)s?\b|\blink\s+insertions?\b|\b(buy|sell|selling|paid)\s+(backlinks?|reviews?|followers|traffic)\b|\bcrypto(currency)?\b|\bcasino\b|\bloans?\s+(up\s+to|approved)\b/i,
  },
  {
    name: "price-talk",
    points: 1,
    re: /\b(affordable|cheap(est)?|low\s+cost|discount(ed)?|best\s+price|free\s+(sample|mockup|demo)|money[\s-]back|guarantee[sd]?)\b/i,
  },
  {
    name: "service-menu",
    points: 1,
    re: /\b(web(site)?\s+(design|development|redesign)|seo|app\s+development|digital\s+marketing|lead\s+generation|logo\s+design|video\s+editing|virtual\s+assistant|data\s+entry)\s+(services?|agency|company|experts?|packages?)\b/i,
  },
];

function countLinks(s: string): number {
  return (s.match(LINK) ?? []).length;
}

/** Share of letters that are outside the Latin alphabet (0 to 1). */
function nonLatinShare(s: string): number {
  const letters = s.match(/\p{L}/gu) ?? [];
  if (letters.length < 20) return 0;
  const nonLatin = letters.filter((c) => !/\p{Script=Latin}/u.test(c)).length;
  return nonLatin / letters.length;
}

/** A phone written with a country code other than +1. The site serves the US and Canada. */
function foreignPhone(phone: string): boolean {
  const p = phone.replace(/[\s().-]/g, "");
  return /^(\+|00)/.test(p) && !/^(\+|00)1\d{10}$/.test(p);
}

export function checkSpam(f: LeadFields, threshold: number = SPAM_THRESHOLD): SpamVerdict {
  const message = f.message ?? "";
  const text = [f.name, f.business, message].filter(Boolean).join("\n");

  // Strong signals: drop on their own.
  if (MESSAGING_LINK.test(text)) return { spam: true, reason: "messaging-link", score: 99 };
  const links = countLinks(message);
  if (links >= 3) return { spam: true, reason: "many-links", score: 99 };

  let score = 0;
  const hits: string[] = [];
  const add = (name: string, points: number) => {
    score += points;
    hits.push(name);
  };

  for (const s of SIGNALS) if (s.re.test(text)) add(s.name, s.points);

  const lower = text.toLowerCase();
  const platforms = REVIEW_PLATFORMS.filter((p) => lower.includes(p)).length;
  if (platforms >= 3 && /\breviews?\b/i.test(text)) add("review-platform-list", 2);

  if (links === 2) add("two-links", 2);
  if (foreignPhone(f.phone ?? "")) add("foreign-phone", 1);
  if (message.length > 700) add("long-message", 1);
  // Mostly written in a non-Latin script: the site serves the US and Canada in English.
  if (nonLatinShare(message) > 0.5) add("non-latin", 3);

  if (score >= threshold) return { spam: true, reason: hits.join("+"), score };
  return { spam: false, score };
}

/** The form reports how long it was open before Send was pressed. Missing means no JavaScript: not held against it. */
export function tooFast(elapsedField: string | undefined): boolean {
  if (!elapsedField) return false;
  const ms = Number(elapsedField);
  return Number.isFinite(ms) && ms >= 0 && ms < MIN_FILL_MS;
}

// ── Rate limit and duplicate check ───────────────────────────────────────────
// Kept in memory, so it is per server instance: it stops a burst from one sender,
// which is what the form sees, without needing a database.

export type Clock = () => number;

export class RecentTracker {
  private hits = new Map<string, number[]>();
  private windowMs: number;
  private max: number;
  private now: Clock;
  constructor(windowMs: number, max: number, now: Clock = Date.now) {
    this.windowMs = windowMs;
    this.max = max;
    this.now = now;
  }

  /** Record one hit for this key. Returns true when the key is over its limit. */
  over(key: string): boolean {
    const t = this.now();
    const fresh = (this.hits.get(key) ?? []).filter((x) => t - x < this.windowMs);
    fresh.push(t);
    this.hits.set(key, fresh);
    if (this.hits.size > 5000) this.prune(t);
    return fresh.length > this.max;
  }

  private prune(t: number) {
    for (const [k, v] of this.hits) if (!v.some((x) => t - x < this.windowMs)) this.hits.delete(k);
  }
}

/** Same sender, same words: the fingerprint used to catch a message sent twice. */
export function fingerprint(f: LeadFields): string {
  return `${(f.email ?? "").toLowerCase()}|${(f.message ?? "").toLowerCase().replace(/\s+/g, " ").slice(0, 500)}`;
}
