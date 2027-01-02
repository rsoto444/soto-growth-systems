"""Turn the WordPress export into website/lib/wp-pages.json.

Words are copied exactly. The only changes are listed in CHANGES below, each
one approved by the owner, and every change must match exactly once or the
script stops. Run: python3 code/import_wordpress.py path/to/export.xml
"""
import html
import os, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME_ID = "6"  # the page WordPress served at "/"
OUT = ROOT / "website" / "lib" / "wp-pages.json"

# Public strategy-call booking page on Soto Growth OS (31 December 2026).
# Growth OS sends CSP frame-ancestors 'none', so Calendly embeds become a link.
BOOKING_URL = "https://app.sotogrowthsystems.com/book/strategy-call"
CALENDLY = "https://calendly.com/rsoto443/30min"
CALENDLY_EMBED = '<div class="calendly-inline-widget" data-url="https://calendly.com/rsoto443/30min" style="min-width:320px;height:750px;min-height:750px;width:100%;"></div>'
BOOKING_EMBED = f'<div class="sgs-btns"><a class="sgs-btn sgs-btn--primary" target="_blank" rel="noopener" href="{BOOKING_URL}">Open Scheduler in a New Tab</a></div>'

# Audit fixes approved by the owner on 29 September 2026: titles and meta
# descriptions (None keeps the WordPress description). Body copy is untouched.
SEO_META = {
    '': ('Find and Fix the Growth Leaks Costing Your Business Revenue | Soto Growth Systems', 'Growth leaks are the gaps in follow-up, sales process, CRM use and KPIs that cost owner-led businesses revenue. Find yours with the free Growth Leak Score.'),
    'about-rich': ('Rich Soto: Founder of Soto Growth Systems, Provo, Utah', 'Rich Soto founded Soto Growth Systems. See how he helps owner-led businesses find and fix the leaks that stall growth.'),
    'book-a-strategy-call': ('Book a Free Growth Strategy Call | Soto Growth Systems', 'Book a free 30-minute growth strategy call with Soto Growth Systems to find where your business is losing revenue to broken growth systems. Pick a time.'),
    'contact': ('Contact Soto Growth Systems | Call, Email or Book a Call', 'Contact Soto Growth Systems in Provo, Utah. Call +1 833-854-0901, book a strategy call, take the free Growth Leak Score, or send a general enquiry.'),
    'fractional-growth-operator': ('Fractional COO Services for Owner-Led Businesses | SGS', 'Fractional COO services for owner-led businesses: we run your KPI reviews, pipeline checks and monthly reporting after the build. From $5,500 a month.'),
    'growth-leak-assessment': ('Growth Leak Assessment: Free Score or $997 Expert Review', 'Growth Leak Assessment options: take the free 10-question Growth Leak Score, or book the Professional Growth Leak Assessment™ from $997. See which fits.'),
    'growth-os-blueprint': ('Growth OS Blueprint™: Self-Implementation From $7,500', 'The Growth OS Blueprint™ diagnoses, designs and documents your Growth Operating System in 4 to 6 weeks, from $7,500 one-time. Your own team implements it.'),
    'growth-os-implementation-draft-v2': ('Growth OS Guided Implementation™: Done-With-You Build', 'Growth OS Guided Implementation™ builds your Growth OS with your team in 90 days, from $18,000 setup plus $4,500 a month with a 3-month minimum.'),
    'growth-os-implementation': ('Growth OS Implementation™: Turn Your Roadmap Into a System', 'Growth OS Implementation™ turns your growth roadmap into a working operating system: priorities, processes, CRM, automation, KPIs and accountability.'),
    'growth-os-managed-implementation': ('Growth OS Managed Implementation™: Done-For-You Build', None),
    'privacy-policy': ('Privacy Policy and SMS Messaging | Soto Growth Systems', 'Privacy policy for Soto Growth Systems: how we collect, use and protect information from this website, booking forms, contact forms and text messages.'),
    'terms-of-use': ('Terms & Conditions of Use and SMS Program Terms | Soto Growth Systems', None),
    'resources': ('Growth Leaks Checklist and Resources | Soto Growth Systems', 'Get the 10 Growth Leaks Checklist and practical tools to improve lead capture, follow-up, CRM use, KPI visibility and owner bottlenecks in your business.'),
    'soto-growth-os': ('Soto Growth OS™: From Growth Leaks to a Clear Roadmap', 'See how Soto Growth Systems diagnoses growth leaks and designs a roadmap for owner-led service businesses. Start with the free Growth Leak Score.'),
}

# New addresses (old address -> new), each with a permanent redirect in
# website/lib/redirects.json. Links on every page are pointed at the new one.
MOVED = {"growth-os-implementation-draft-v2": "growth-os-guided-implementation"}

# Links to pages that no longer exist, pointed at their replacement.
LINK_FIXES = {'href="/book-assessment/"': 'href="/growth-leak-assessment/"',
              # The score moved into this site on 4 October 2026 (/growth-leak-score/).
              'href="https://growthleak.sotogrowthsystems.com/': 'href="/growth-leak-score/'}


# (page slug, old text, new text, why)
# Pages written on the new site, not carried over from WordPress.
NEW_PAGES = {
    "construction-business-consultant": ("Construction Business Consultant",
        "Construction Business Consultant for Contractors | SGS",
        "Construction business consultant for HVAC, plumbing, roofing and solar contractors: fix slow replies, lost estimates and CRM gaps. Diagnosis from $997.",
        "2026-09-29", "live"),
    "business-growth-consultant": ("Business Growth Consultant",
        "Business Growth Consultant for Owner-Led Businesses | SGS",
        "Business growth consultant for owner-led businesses doing $500K+: we find the Growth Leaks costing you revenue and install the fix. Diagnosis from $997.",
        "2026-09-29", "live"),
    "crm-consulting-services": ("CRM Consulting Services",
        "CRM Consulting Services: GoHighLevel Setup and Cleanup | SGS",
        "CRM consulting services for owner-led businesses: GoHighLevel setup, CRM cleanup, follow-up automation and team training. Diagnosis from $997.",
        "2026-09-29", "live"),
    "crm-implementation-services": ("CRM Implementation Services",
        "CRM Implementation Services: Move Onto GoHighLevel | SGS",
        "CRM implementation services for owner-led businesses moving onto GoHighLevel: data migration, reconnected forms and calendars, team training.",
        "2026-09-29", "live"),
    "business-process-improvement-consultant": ("Business Process Improvement Consultant",
        "Business Process Improvement Consultant for Owners | SGS",
        "Business process improvement consultant for owner-led businesses: sales, delivery, finance, HR and admin processes fixed with SOPs. From $997.",
        "2026-09-29", "live"),
    "small-business-consultant": ("Small Business Consultant",
        "Small Business Consultant for Established Owners | SGS",
        "Small business consultant for established owner-led businesses earning $500K+: fix sales, follow-up, CRM and processes. Published prices from $997.",
        "2026-09-29", "live"),
}

CHANGES = [
    ("fractional-growth-operator",
     "Scope, cadence, and price are confirmed on a",
     "It starts at $5,500 per month with a 6-month minimum and no setup fee. Scope and cadence are confirmed on a",
     "Owner set the price on 28 September 2026"),
    ("fractional-growth-operator",
     "Fractional Growth Operator™ pricing is not published and is confirmed only after scope, cadence, and deliverables are agreed.",
     "Fractional Growth Operator™ starts at $5,500 per month with a 6-month minimum and no setup fee. Final pricing is confirmed after scope, cadence, and deliverables are agreed.",
     "Owner set the price on 28 September 2026"),
    ("about-rich",
     "business growth systems.</p>",
     "business growth systems.</p><p>Soto Growth Systems turns leads into booked calls and steady revenue with a system that doesn't depend on the owner.</p>",
     "Owner approved SGS-only About Rich wording, 2 January 2027"),
    ("contact",
     'href="/#enquiry-form"',
     'href="#enquiry-form"',
     "Go to Form button pointed at the homepage instead of this page's form"),
    ("contact",
     "<!-- FLUENT_FORM_SHORTCODE -->",
     "<!-- SGS_ENQUIRY_FORM -->",
     "The form WordPress never built; the site fills this spot with the enquiry form"),
    ("privacy-policy",
     '<h2 class="sgs-h2">7. Information Sharing</h2>',
     '<h2 class="sgs-h2">SMS/Text Messaging</h2>\n      <p class="sgs-p">Soto Growth Systems asks for two separate, optional text-message consents. One covers informational texts about your inquiry and booked calls, such as confirmations and reminders. The other covers marketing texts, such as offers and updates about our services. Agreeing to one does not agree to the other. Neither consent is a condition of purchase. If you opt in, we collect your mobile number and use it only to send the messages you agreed to receive. Message frequency varies. Message and data rates may apply. You can opt out at any time by replying STOP, or reply HELP for help.</p>\n\n      <p class="sgs-p">No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent will not be shared with any third parties.</p>\n\n      <p class="sgs-p">We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes.</p>\n\n      <h2 class="sgs-h2">7. Information Sharing</h2>',
     "Separate informational and marketing SMS consent, 30 December 2026"),
    ("terms-of-use",
     '<h2 class="sgs-h2">15. Contact</h2>',
     '<h2 class="sgs-h2">SMS Program Terms</h2>\n      <p class="sgs-p">Program: Soto Growth Systems informational text messages and marketing text messages. These are separate. Agreeing to one does not agree to the other.</p>\n      <p class="sgs-p">If you opt in to informational texts, you agree to receive text messages from Soto Growth Systems about your inquiry and booked calls, such as confirmations and reminders. If you opt in to marketing texts, you agree to receive marketing text messages from Soto Growth Systems, such as offers and updates about our services. Consent is not a condition of purchase.</p>\n      <p class="sgs-p">Message frequency varies. Message and data rates may apply.</p>\n      <p class="sgs-p">Reply <strong>STOP</strong> to cancel at any time. Reply <strong>HELP</strong> for help, or contact us through <a href="/contact/">sotogrowthsystems.com/contact</a>. See our <a href="https://sotogrowthsystems.com/privacy-policy/">Privacy Policy</a>.</p>\n      <p class="sgs-p">Carriers are not liable for delayed or undelivered messages.</p>\n\n      <h2 class="sgs-h2">15. Contact</h2>',
     "Separate informational and marketing SMS consent, 30 December 2026"),
    ("book-a-strategy-call",
     "Calls are held on Zoom.",
     "Calls are held on Google Meet.",
     "The SGS Strategy Call calendar uses Google Meet; owner shown before/after"),
    # Headline insertions, owner approved 29 September 2026: words added only.
    ("about-rich", '<h1 id="about-rich-title">Build', '<h1 id="about-rich-title">Rich Soto: Build', "Page name in the headline"),
    ("growth-os-implementation-draft-v2", "<h1>Growth OS Implementation, Built", "<h1>Growth OS Guided Implementation, Built", "Page name in the headline"),
    ("growth-os-implementation", '<h1 id="implementation-title">Turn', '<h1 id="implementation-title">Growth OS Implementation: Turn', "Page name in the headline"),
    ("growth-os-managed-implementation", "<h1>A Done For You", "<h1>Managed Implementation: A Done For You", "Page name in the headline"),
    ("resources", "<h1>Growth Infrastructure Resources", "<h1>Growth Leaks Checklist and Growth Infrastructure Resources", "Page name in the headline"),
    ("fractional-growth-operator", "<h1>Fractional Growth Operator: The", "<h1>Fractional Growth Operator (Fractional COO): The", "Target keyword in the headline, owner approved fractional COO 29 September 2026"),
    ("fractional-growth-operator",
     '<h2>Frequently Asked Questions</h2>\n    </div>\n    <div class="sgs-faq">\n',
     '<h2>Frequently Asked Questions</h2>\n    </div>\n    <div class="sgs-faq">\n'
     '      <details>\n        <summary>Is a Fractional Growth Operator a fractional COO?</summary>\n'
     '        <p>Yes, focused on your growth system. It is part-time, senior operating leadership for the parts of the business that bring in and convert revenue: KPIs, pipeline, follow-up, CRM adoption and accountability. It does not cover finance, HR or fulfilment.</p>\n      </details>\n'
     '      <details>\n        <summary>How is this different from hiring a full-time or outsourced COO?</summary>\n'
     '        <p>A full-time chief operating officer is a permanent executive hire. A Fractional Growth Operator is a part-time, outsourced COO role with a fixed operating cadence, starting at $5,500 a month with a 6-month minimum and no setup fee. Scope is confirmed before it starts.</p>\n      </details>\n',
     "Two fractional COO FAQ answers, owner approved 29 September 2026"),
    ("fractional-growth-operator",
     "<p>No. It is included in Growth OS Managed Implementation™ and, as a standalone engagement, is scoped after an implementation phase or during a strategy call based on complexity and cadence.</p>",
     "<p>Yes. It starts at $5,500 per month with a 6-month minimum and no setup fee. It is also included in Growth OS Managed Implementation™.</p>",
     "Price is published, owner approved 29 September 2026"),
    ("fractional-growth-operator",
     "Standalone pricing for the Fractional Growth Operator function is not published.",
     "Standalone pricing for the Fractional Growth Operator function starts at $5,500 per month.",
     "Price is published, owner approved 29 September 2026"),
    ("soto-growth-os", "          Connect the systems that make growth possible", "          Soto Growth OS™: Connect the systems that make growth possible", "Page name in the headline"),
    # Facts corrected to match the calendar, phone and in-person meetings, owner approved 29 September 2026.
    ("book-a-strategy-call", "<p>Zoom. A link is included in your calendar confirmation", "<p>Google Meet. A link is included in your calendar confirmation", "Calendar uses Google Meet"),
    ("contact", "<p>We don't publish a phone number. The fastest way", "<p>Yes, +1 833-854-0901, on business days in Mountain Time. The fastest way", "Phone is now published"),
    ("contact", "<p>All calls and meetings are held on Zoom. A meeting link", "<p>Strategy calls are held on Google Meet, and we also meet clients in person in Utah County and Salt Lake County. A meeting link", "Google Meet and in-person meetings"),
    ("contact", "and meetings are held on Zoom regardless of your location.", "and meet in person in Utah County and Salt Lake County, or on Google Meet anywhere else.", "Google Meet and in-person meetings"),
    ("contact", "<p>No. All meetings are held on Zoom.</p>", "<p>Yes, in Utah County and Salt Lake County. Everywhere else, meetings are held on Google Meet.</p>", "In-person meetings, owner approved 29 September 2026"),
    ("contact", "does not publish a street address or phone number.", "does not publish a street address.", "Phone is now published, owner approved 29 September 2026"),
    ("terms-of-use", '<h1 class="sgs-h1">Terms of Use</h1>', '<h1 class="sgs-h1">Terms &amp; Conditions of Use</h1>', "Heading for texting registration, owner asked 28 December 2026"),
    ("privacy-policy", 'may contact you by email, phone, text message, or other', 'may contact you by email, phone, text message (if you have opted in), or other', "Texts go only to people who opted in, owner approved 28 December 2026"),
    ("privacy-policy",
     "Last updated: June 3, 2026",
     "Last updated: December 30, 2026",
     "SMS wording updated; owner approved the new date 28 December 2026"),
    ("terms-of-use",
     "Last updated: June 3, 2026",
     "Last updated: December 30, 2026",
     "SMS wording updated; owner approved the new date 28 December 2026"),
    ('soto-growth-os', 'The Soto Growth OS™ is a practical growth operating system for established owner-led businesses that need better visibility, stronger execution, and less dependence on the owner.', 'The Soto Growth OS™ is how Soto Growth Systems diagnoses growth leaks in established owner-led service businesses and designs a roadmap to fix them. It connects how leads come in, how your team follows up, which numbers you watch, and who owns each step. Start with the free Growth Leak Score to see where your business may be losing ground.', 'Approved page wording, 2 January 2027'),
    ('soto-growth-os', 'Begin with the free Growth Leak Assessment', 'Begin with the free Growth Leak Score', 'Approved page wording, 2 January 2027'),
    ('soto-growth-os', '<a\n            class="sgs-home-button sgs-home-primary"\n            href="/growth-leak-score/"\n            target="_blank"\n            rel="noopener"\n          >\n            Take the Free Assessment\n          </a>', '<a\n            class="sgs-home-button sgs-home-primary"\n            href="/growth-leak-score/"\n            target="_blank"\n            rel="noopener"\n          >\n            Take the Free Growth Leak Score\n          </a>', 'Approved page wording, 2 January 2027'),
    ('soto-growth-os', '<a\n            class="sgs-home-button sgs-home-secondary"\n            href="https://app.sotogrowthsystems.com/book/strategy-call"\n            target="_blank"\n            rel="noopener"\n          >\n            Book a Growth Leak Assessment\n          </a>', '<a\n            class="sgs-home-button sgs-home-secondary"\n            href="https://app.sotogrowthsystems.com/book/strategy-call"\n            target="_blank"\n            rel="noopener"\n          >\n            Book a Growth Strategy Call\n          </a>', 'Approved page wording, 2 January 2027'),
    ('soto-growth-os', '<a\n          class="sgs-home-button sgs-home-white-button"\n          href="/growth-leak-score/"\n          target="_blank"\n          rel="noopener"\n        >\n          Take the Free Assessment\n        </a>', '<a\n          class="sgs-home-button sgs-home-white-button"\n          href="/growth-leak-score/"\n          target="_blank"\n          rel="noopener"\n        >\n          Take the Free Growth Leak Score\n        </a>', 'Approved page wording, 2 January 2027'),
    ('soto-growth-os', '<a\n          class="sgs-home-button sgs-home-outline-button"\n          href="https://app.sotogrowthsystems.com/book/strategy-call"\n          target="_blank"\n          rel="noopener"\n        >\n          Book a Growth Leak Assessment\n        </a>', '<a\n          class="sgs-home-button sgs-home-outline-button"\n          href="https://app.sotogrowthsystems.com/book/strategy-call"\n          target="_blank"\n          rel="noopener"\n        >\n          Book a Growth Strategy Call\n        </a>', 'Approved bottom booking button wording, 2 January 2027'),
    ('soto-growth-systems-find-and-fix-the-growth-leaks-costing-your-business-revenue', re.compile('No\\.\\ Soto\\ Growth\\ Systems\\ is\\ a\\ growth\\ infrastructure\\ company\\.\\ Marketing\\ fulfillment\\ work,\\ such\\ as\\ websites,\\ SEO,\\ advertising,\\ and\\ content,\\ is\\ handled\\ by\\ our\\ partner,\\ [^<>.\\n]{1,80}?\\.\\ SGS\\ owns\\ strategy,\\ systems,\\ and\\ accountability\\.'), 'No. Soto Growth Systems is a growth infrastructure company and is not a marketing agency. Marketing fulfillment work, such as websites, SEO, advertising, and content, is handled by our partner network. SGS owns strategy, systems, and accountability.', 'Approved brand fix, 2 January 2027'),
    ('about-rich', re.compile('When\\ approved\\ marketing\\ work\\ is\\ appropriate,\\ [^<>.\\n]{1,80}?\\ may\\ provide\\ fulfillment'), 'When approved marketing work is appropriate, our partner network may provide fulfillment', 'Approved brand fix, 2 January 2027'),
    ('about-rich', re.compile('SGS\\ is\\ broader\\ than\\ a\\ traditional\\ marketing\\ agency\\.\\ It\\ is\\ a\\ Growth\\ Infrastructure\\ Company\\.\\ [^<>.\\n]{1,80}?\\ may\\ fulfill\\ approved\\ marketing\\ work\\ when\\ appropriate\\.'), 'No. SGS is not a marketing agency. It is a growth infrastructure company.', 'Approved brand fix, 2 January 2027'),
    ('about-rich', '<div class="sgs-home-grid-3"><article class="sgs-home-card"><h3>Assess</h3><p>Understand the business, evidence, current systems, constraints, and desired operating condition.</p></article><article class="sgs-home-card"><h3>Prioritize</h3><p>Translate findings into an ordered roadmap with owners, dependencies, decisions, and acceptance criteria.</p></article><article class="sgs-home-card"><h3>Implement</h3><p>Provide the appropriate blueprint, collaborative implementation, or ongoing operating support.</p></article></div>', '<div class="sgs-home-grid-3" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))!important"><article class="sgs-home-card"><h3>Diagnose</h3><p>We identify which of the 10 Growth Leaks™ are active, using the Growth Leak Score™, a Professional Growth Leak Assessment™, or both.</p></article><article class="sgs-home-card"><h3>Design</h3><p>We map your current growth system, design the future-state Soto Growth OS™, and document the prioritized fixes in a roadmap.</p></article><article class="sgs-home-card"><h3>Install</h3><p>Depending on the level you choose, your team implements with our guidance, or SGS builds the CRM, workflows, and reporting directly.</p></article><article class="sgs-home-card"><h3>Operate</h3><p>KPI visibility and an accountability rhythm keep the system working, with optional ongoing Fractional Growth Operator™ support.</p></article></div>', 'Approved brand fix, 2 January 2027'),
    ('about-rich', '<a class="sgs-home-button sgs-home-primary" href="/growth-leak-score/" target="_blank" rel="noopener">Take the Free Assessment</a>', '<a class="sgs-home-button sgs-home-primary" href="https://sotogrowthsystems.com/growth-leak-score/" target="_blank" rel="noopener">Take the Free Growth Leak Score</a>', 'Approved brand fix, 2 January 2027'),
    ('about-rich', '<a class="sgs-home-button sgs-home-white-button" href="/growth-leak-score/" target="_blank" rel="noopener">Take the Free Assessment</a>', '<a class="sgs-home-button sgs-home-white-button" href="https://sotogrowthsystems.com/growth-leak-score/" target="_blank" rel="noopener">Take the Free Growth Leak Score</a>', 'Approved brand fix, 2 January 2027'),
    ('about-rich', 'Start with the free Growth Leak Assessment', 'Start with the Free Growth Leak Score', 'Approved brand fix, 2 January 2027'),
    ('about-rich', 'Use the free assessment as a starting point', 'Use the Free Growth Leak Score as a starting point', 'Approved brand fix, 2 January 2027'),
    ('fractional-growth-operator', re.compile('handled\\ by\\ [^<>.\\n]{1,80}?\\ as\\ a\\ fulfillment\\ partner\\.'), 'handled by our partner network.', 'Approved brand fix, 2 January 2027'),
    ('growth-os-implementation', re.compile('Marketing\\ fulfillment\\ may\\ be\\ coordinated\\ through\\ [^<>.\\n]{1,80}?'), 'Marketing fulfillment may be coordinated through our partner network', 'Approved brand fix, 2 January 2027'),
    ('growth-os-implementation', re.compile('may\\ be\\ fulfilled\\ by\\ [^<>.\\n]{1,80}?\\ when\\ appropriate\\.'), 'may be fulfilled by our partner network when appropriate.', 'Approved brand fix, 2 January 2027'),
]


def field(item, pattern):
    m = re.search(pattern, item, re.S)
    return m.group(1) if m else ""


def text_of(fragment):
    t = re.sub(r"<(style|script)\b.*?</\1>", " ", fragment, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()


def fallback_description(content):
    # First real paragraph of the page, cut at a word boundary.
    for p in re.findall(r"<p\b[^>]*>(.*?)</p>", content, re.S):
        t = text_of(p)
        if len(t) > 80:
            if len(t) <= 158:
                return t
            return t[:155].rsplit(" ", 1)[0].rstrip(",;:") + "..."
    return ""


def main(xml_path):
    xml = Path(xml_path).read_text(encoding="utf-8")
    pages = []
    for item in re.findall(r"<item>(.*?)</item>", xml, re.S):
        if field(item, r"<wp:post_type><!\[CDATA\[(\w+)") != "page":
            continue
        if field(item, r"<wp:status><!\[CDATA\[(\w+)") != "publish":
            continue
        pid = field(item, r"<wp:post_id>(\d+)")
        slug = field(item, r"<wp:post_name><!\[CDATA\[(.*?)\]")
        title = html.unescape(field(item, r"<title><!\[CDATA\[(.*?)\]\]>"))
        content = field(item, r"<content:encoded><!\[CDATA\[(.*?)\]\]></content:encoded>")
        meta = dict(re.findall(r"<wp:meta_key><!\[CDATA\[(.*?)\]\]></wp:meta_key>\s*<wp:meta_value><!\[CDATA\[(.*?)\]\]></wp:meta_value>", item, re.S))
        seo_title = meta.get("rank_math_title") or meta.get("XAGIO_SEO_TITLE") or ""
        seo_desc = meta.get("rank_math_description") or meta.get("XAGIO_SEO_DESCRIPTION") or ""

        content = re.sub(r"<!-- /?wp:html -->", "", content).strip()
        # The Resources checklist form is a GoHighLevel embed and needs
        # form_embed.js, added by the page component. Booking no longer embeds.
        needs = []
        if "form_embed.js" in content:
            needs.append("ghl-form")
        # Loader scripts are added by the page component; JSON-LD stays in place.
        content = re.sub(r"<script(?![^>]*application/ld\+json)[^>]*>\s*</script>", "", content)
        # Calendly to the GoHighLevel calendar: the inline embed first, then links.
        content = content.replace(CALENDLY_EMBED, BOOKING_EMBED).replace(CALENDLY, BOOKING_URL)
        if "calendly" in content:
            sys.exit(f"{slug}: a Calendly reference is left over")

        # Keep the Resources checklist form on the neutral embed address.
        if slug == "resources":
            content = re.sub(
                r"https://[^/\s\"']+/widget/form/N8UId4BuC3fa2010iD7a",
                "https://api.leadconnectorhq.com/widget/form/N8UId4BuC3fa2010iD7a",
                content,
            )

        for cslug, old, new, _ in CHANGES:
            if cslug == slug:
                if isinstance(old, re.Pattern):
                    n = len(old.findall(content))
                    label = old.pattern[:60]
                else:
                    n = content.count(old)
                    label = old[:60]
                if n != 1:
                    sys.exit(f"{slug}: expected 1 match for change, found {n}: {label}")
                if isinstance(old, re.Pattern):
                    content = old.sub(lambda _: new, content)
                else:
                    content = content.replace(old, new)

        for old_link, new_link in LINK_FIXES.items():
            content = content.replace(old_link, new_link)
        for old_slug, new_slug in MOVED.items():
            content = content.replace(f"/{old_slug}/", f"/{new_slug}/")
        seo_key = "" if pid == HOME_ID else slug
        if seo_key in SEO_META:
            seo_title = SEO_META[seo_key][0]
            seo_desc = SEO_META[seo_key][1] or seo_desc

        path = "/" if pid == HOME_ID else f"/{MOVED.get(slug, slug)}/"
        pages.append({
            "path": path,
            "oldPath": f"/{slug}/" if pid == HOME_ID else None,
            "title": seo_title or f"{title} | Soto Growth Systems",
            "description": seo_desc or fallback_description(content),
            "name": title.split(" | ")[0],
            "date": field(item, r"<wp:post_date><!\[CDATA\[(\d{4}-\d\d-\d\d)"),
            "needs": needs,
            "hasMain": "<main" in content,
            "html": content,
        })
    # Pages written after the move (by /service-page and /blog-post) live in
    # website/content/pages/<slug>.html; their titles and descriptions sit in NEW_PAGES.
    for slug, (name, seo_title, seo_desc, date, status) in NEW_PAGES.items():
        if status == "draft" and os.environ.get("SGS_DRAFTS") != "1":
            continue
        content = (ROOT / "website" / "content" / "pages" / f"{slug}.html").read_text(encoding="utf-8")
        content = re.sub(r"^<!--.*?-->\s*", "", content, flags=re.S).strip()
        pages.append({"path": f"/{slug}/", "oldPath": None, "title": seo_title, "description": seo_desc, "name": name,
                      "date": date, "needs": [], "hasMain": False, "html": content})
    pages.sort(key=lambda p: p["path"])
    OUT.write_text(json.dumps(pages, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(pages)} pages written to {OUT.relative_to(ROOT)}")
    for p in pages:
        print(f"  {p['path']:45} {p['title'][:70]}")


if __name__ == "__main__":
    main(sys.argv[1])
