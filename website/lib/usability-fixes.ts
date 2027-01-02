// Usability fixes applied on top of the imported pages.
// The imported source in wp-pages.json stays unchanged.
type Change = { from: string; to: string; all: boolean };
const changes: Record<string, Change[]> = {
  "/": [
    {
      "from": "Soto Growth Systems is a growth infrastructure company for established, owner-led businesses. We diagnose the ten Growth Leaks™ silently draining leads, follow-up, and sales capacity — then design and install the systems that close them.",
      "to": "Soto Growth Systems is a growth infrastructure company for established, owner-led businesses. We find where your business loses leads and fix how your team follows up.",
      "all": false
    },
    {
      "from": "A growth infrastructure company builds and repairs the operating systems behind your marketing — lead capture, speed-to-lead, follow-up, sales process, CRM discipline, KPI visibility, and accountability — so the leads you already generate are captured, answered, followed up, and tracked instead of lost. Soto Growth Systems diagnoses these systems, designs the fix, and can install it for you.",
      "to": "We make sure every new inquiry gets captured, answered, and followed up.",
      "all": false
    },
    {
      "from": "<p>Most owner-led companies we meet are not short on demand. They have a market, a reputation, and a pipeline of inbound interest. What they don't have is a reliable system for turning that interest into booked, closed, repeatable revenue.</p>",
      "to": "<p>Most owner-led companies we meet already have interested customers. What they lack is a reliable way to turn that interest into sales.</p>",
      "all": false
    },
    {
      "from": "<p>Leads sit unanswered for hours. Follow-up depends on whichever team member remembers to do it. The CRM has fields nobody fills in. The owner still has to check on deals personally to know if anything is moving. None of this shows up as a single dramatic failure — it shows up as revenue that should have closed and didn't, quietly, every week.</p>",
      "to": "<p>New inquiries go unanswered for hours, and follow-up depends on someone remembering. Your customer records are incomplete, so you have to check on deals yourself.</p>",
      "all": false
    },
    {
      "from": "<p>These are Growth Leaks: specific, identifiable breakdowns in how a lead moves from first contact to closed customer. Each one is fixable on its own. Left alone, they compound — a slow response makes follow-up less likely to land, weak follow-up makes the sales process inconsistent, and an inconsistent sales process makes it harder for the owner to step back from day-to-day deals.</p>",
      "to": "<p>These are Growth Leaks: places where your business loses customers between first contact and a sale. Each one can be fixed.</p>",
      "all": false
    },
    {
      "from": "<p>The owner usually senses that something is off long before anyone can name it. Revenue is unpredictable month to month. Good months don't repeat reliably. The team is busy, but busy doesn't always mean productive in the pipeline. Naming the specific leak is the first step toward fixing it instead of just working harder around it.</p>",
      "to": "",
      "all": false
    },
    {
      "from": "<p>The default response to inconsistent growth is to spend more on marketing. More ads, more content, more lead sources. If the system receiving those leads is leaking — slow response, weak follow-up, no sales process, no visibility into what's actually happening — additional volume just increases the size of the loss.</p>",
      "to": "<p>When growth slows, many businesses spend more on marketing. But if new inquiries aren't answered and followed up, more marketing just means more missed customers.</p>",
      "all": false
    },
    {
      "from": "<p>A growth infrastructure company works upstream of marketing spend. Before adding volume, we look at what happens to the leads you already have: how fast they're contacted, how consistently they're followed up with, whether your sales process is repeatable, whether your CRM data can be trusted, and whether anyone besides the owner is accountable for the outcome.</p>",
      "to": "<p>We start with the inquiries you already get. We check how quickly your team responds, how consistently it follows up, and whether your records and sales process are reliable.</p>",
      "all": false
    },
    {
      "from": "Once Growth Leaks are identified, they're closed through six interconnected pillars.",
      "to": "Once we find your Growth Leaks, we fix them using Soto Growth OS™, our system for managing how your team handles and tracks customers. It has six parts.",
      "all": false
    },
    {
      "from": "<p>Self-Implementation. SGS diagnoses, designs, documents, and teaches — your team implements.</p>",
      "to": "<p>Self-Implementation: we design it, your team builds it.</p>",
      "all": false
    },
    {
      "from": "<p>Done-With-You. SGS manages the build; your team executes with weekly support and training.</p>",
      "to": "<p>Done-With-You: we build it with your team.</p>",
      "all": false
    },
    {
      "from": "<section class=\"sgs-sec sgs-sec--hero\">",
      "to": "<section class=\"sgs-sec sgs-sec--hero sgs-home-hero-compact\">",
      "all": false
    }
  ],
  "/contact/": [
    {
      "from": "Soto Growth Systems is a Growth Infrastructure Company based in Provo, Utah, working with owner-led businesses across the country. Use the routing below to get to the right next step, or send a general enquiry.",
      "to": "Pick how you'd like to reach us, or send us a message.",
      "all": false
    }
  ],
  "/book-a-strategy-call/": [
    {"from": "Use the \"Open Scheduler in a New Tab\" button on this page.", "to": "Use the \"Book a Growth Strategy Call\" button on this page.","all":false},
    {
      "from": "Pick a time on the scheduler.</p>",
      "to": "The scheduling calendar opens in a new tab.</p>",
      "all": false
    },
    {
      "from": "If there's a fit, you'll receive a clear recommendation on next steps in writing — which engagement level makes sense, what it includes, and what it costs starting at.",
      "to": "If there's a fit, we'll send you the next steps in writing, including what we'd do and the starting price.",
      "all": false
    }
  ],
  "/growth-os-implementation/": [
    {
      "from": ">Take the Free Assessment<",
      "to": ">Take the Free Growth Leak Score<",
      "all": true
    },
    {
      "from": "Start with the free Growth Leak Assessment or book a conversation",
      "to": "Start with the Free Growth Leak Score or book a conversation",
      "all": false
    }
  ],
  "/growth-os-blueprint/": [
    {
      "from": "<h1>Growth OS Blueprint™: The Self-Implementation Path to a Documented Growth Operating System</h1>",
      "to": "<h1>Growth OS Blueprint™: The Self-Implementation Path to a Documented Growth Operating System</h1><p class=\"sgs-offer-summary\"><strong>Growth OS Blueprint™ (Self-Implementation) — we design it, your team builds it.</strong></p>",
      "all": false
    }
  ],
  "/growth-os-guided-implementation/": [
    {
      "from": "<h1>Growth OS Guided Implementation, Built With Your Team Not Around It</h1>",
      "to": "<h1>Growth OS Guided Implementation, Built With Your Team Not Around It</h1><p class=\"sgs-offer-summary\"><strong>Growth OS Guided Implementation™ — we build it with your team.</strong></p>",
      "all": false
    }
  ],
  "/growth-os-managed-implementation/": [
    {
      "from": "<h1>Managed Implementation: A Done For You Growth Operating System, Built and Run by Soto Growth Systems</h1>",
      "to": "<h1>Managed Implementation: A Done For You Growth Operating System, Built and Run by Soto Growth Systems</h1><p class=\"sgs-offer-summary\"><strong>Growth OS Managed Implementation™ — we build it for you and keep it running.</strong></p>",
      "all": false
    }
  ],
  "/implementation-options/": [
    {"from": "<h1>Growth Systems Implementation Options: Choose How Your Growth OS Gets Installed</h1>", "to": "<h1>Growth Systems Implementation Options: Choose How Your Growth OS Gets Installed</h1><p>Start with the free quiz. Then choose one of three options: do it yourself, work with us, or have us do it for you. Every option starts with either the free Growth Leak Score or the Professional Growth Leak Assessment™. You don’t need to buy the paid assessment first.</p>", "all": false},
    {"from": "No pricing decisions here — just clarity on which implementation path fits your business today.", "to": "All prices are starting prices. Your final price depends on what your business needs.", "all": false},
    {"from": "Every engagement starts with the same diagnosis.", "to": "Every engagement starts with a diagnosis: the free Growth Leak Score or the Professional Growth Leak Assessment™.", "all": false},
    {
      "from": "<h3>Growth OS Blueprint™ — Self-Implementation</h3>",
      "to": "<h3>Growth OS Blueprint™ — Self-Implementation</h3><p class=\"sgs-offer-summary\"><strong>We design it, your team builds it.</strong></p>",
      "all": false
    },
    {
      "from": "<h3>Growth OS Guided Implementation™</h3>",
      "to": "<h3>Growth OS Guided Implementation™</h3><p class=\"sgs-offer-summary\"><strong>We build it with your team.</strong></p>",
      "all": false
    },
    {
      "from": "<h3>Growth OS Managed Implementation™</h3>",
      "to": "<h3>Growth OS Managed Implementation™</h3><p class=\"sgs-offer-summary\"><strong>We build it for you and keep it running.</strong></p>",
      "all": false
    }
  ]
};

const legal = new Set(["/privacy-policy/", "/terms-of-use/"]);

function applyDecisionLinks(path: string, html: string): string {
  let result = html.replace(/<a\b([^>]*?)>([^<]*)<\/a>/g, (whole: string, attrs: string, label: string) => {
    const match = attrs.match(/\bhref="([^"]*)"/);
    if (!match) return whole;
    const original = match[1];
    let href = original;
    let text = label;
    const t = label.trim();
    const clean = (v: string) => v.replace(/&amp;/g, "&").replace(/^https:\/\/(www\.)?sotogrowthsystems\.com/, "");
    if (t === "Compare Implementation Options") href = "/implementation-options/";
    else if (["Growth Leak Score", "Take the Free Growth Leak Score", "Take the Free Assessment"].includes(t) && clean(href) === "/growth-leak-assessment/") href = "/growth-leak-score/";

    const destination = clean(href);
    if (destination.startsWith("/growth-leak-score/") && ["Take the Free Assessment", "Assess Your Growth Leaks"].includes(t)) text = "Take the Free Growth Leak Score";
    if (destination === "https://app.sotogrowthsystems.com/book/strategy-call" && ["Book a Growth Leak Assessment", "Book This Assessment", "Open Scheduler", "Open Scheduler in a New Tab"].includes(t)) text = "Book a Growth Strategy Call";
    if (destination === "/growth-leak-assessment/" && ["Book a Growth Leak Assessment", "Book Assessment"].includes(t)) text = "See the Growth Leak Assessment™";
    if (href === original && text === label) return whole;
    const nextAttrs = attrs.slice(0, match.index) + 'href="' + href + '"' + attrs.slice((match.index ?? 0) + match[0].length);
    return "<a" + nextAttrs + ">" + text + "</a>";
  });

  if (path === "/book-a-strategy-call/") {
    const section = result.match(/<section class="sgs-sec">\s*<div class="sgs-wrap">\s*<div class="sgs-sec__head">\s*<h2>Choose a Time<\/h2>[\s\S]*?<\/section>/);
    if (section) {
      const button = section[0].match(/<a\b[^>]*href="https:\/\/app\.sotogrowthsystems\.com\/book\/strategy-call"[^>]*>[\s\S]*?<\/a>/);
      const note = section[0].match(/<p class="sgs-btn-note">[\s\S]*?<\/p>/);
      if (button) {
        result = result.replace(section[0], () => "");
        result = result.replace(/(<p class="sgs-lead">[\s\S]*?<\/p>)/, (lead: string) => lead + '<div class="sgs-btns">' + button[0] + "</div>" + (note ? note[0] : ""));
      }
    }
  }
  return result;
}

export function applyUsabilityFixes(path: string, html: string): string {
  let result = html;
  for (const c of changes[path] ?? []) {
    result = c.all ? result.split(c.from).join(c.to) : result.replace(c.from, () => c.to);
  }
  if (!legal.has(path) && (path === "/soto-growth-os/" || path === "/about-rich/" || path === "/growth-os-implementation/")) {
    result = result
      .replace(/#dbe4f0/gi, "#EFF6FF")
      .replace(/#93c5fd/gi, "#D4A72C");
  }
  if (!legal.has(path)) result = applyDecisionLinks(path, result);
  return result;
}
