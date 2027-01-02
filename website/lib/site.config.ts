// Business facts for Soto Growth Systems. Every value here was given by the
// owner (see CLAUDE.md "My setup"). Never copy facts from another business in here.
export const site = {
  name: "Soto Growth Systems",
  url: "https://sotogrowthsystems.com",
  phone: "+1 833-854-0901",
  email: "contact@sotogrowthsystems.com",
  cityLine: "Provo, Utah",
  hours: "Business days, Mountain Time",
  founded: "2026",
  // GoHighLevel inbound webhook (SGS sub-account). Never in code: set
  // LEAD_WEBHOOK_URL in website/.env.local and in Vercel.
  leadWebhook: (process.env.LEAD_WEBHOOK_URL ?? null) as string | null,
  // Public strategy-call booking page on Soto Growth OS. Replaced the
  // GoHighLevel calendar on 31 December 2026. The Growth OS page sends
  // CSP frame-ancestors 'none', so the site links out instead of embedding.
  bookingUrl: "https://app.sotogrowthsystems.com/book/strategy-call",
  scoreUrl: "/growth-leak-score/",
  nav: [
    { label: "Home", href: "/" },
    { label: "About Rich", href: "/about-rich/" },
    { label: "Free Growth Leak Score", href: "/growth-leak-score/" },
    { label: "Soto Growth OS™", href: "/soto-growth-os/" },
    { label: "Implementation Options", href: "/implementation-options/" },
  ],
  offers: [
    { label: "Growth Leak Assessment™", href: "/growth-leak-assessment/" },
    { label: "Growth OS Blueprint™", href: "/growth-os-blueprint/" },
    { label: "Guided Implementation™", href: "/growth-os-guided-implementation/" },
    { label: "Managed Implementation™", href: "/growth-os-managed-implementation/" },
    { label: "Fractional Growth Operator™", href: "/fractional-growth-operator/" },
    { label: "Business Growth Consulting", href: "/business-growth-consultant/" },
    { label: "CRM Consulting", href: "/crm-consulting-services/" },
    { label: "CRM Implementation", href: "/crm-implementation-services/" },
    { label: "Process Improvement", href: "/business-process-improvement-consultant/" },
    { label: "Small Business Consulting", href: "/small-business-consultant/" },
    { label: "For Contractors", href: "/construction-business-consultant/" },
  ],
  company: [
    { label: "About Rich", href: "/about-rich/" },
    { label: "Soto Growth OS™", href: "/soto-growth-os/" },
    { label: "Growth OS Implementation™", href: "/growth-os-implementation/" },
    { label: "Resources", href: "/resources/" },
    { label: "Contact", href: "/contact/" },
  ],
};
