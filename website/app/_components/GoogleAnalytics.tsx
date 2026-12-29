// Standard GA4 tag for the live marketing site. It loads only on the production
// hosts so localhost and Vercel preview builds do not send hits. Page views on
// client-side navigation come from GA4 enhanced measurement (history events),
// so this file does not send extra page_view events.
const MEASUREMENT_ID = "G-H0L5JTRNLM";

const gaSnippet = `
(function () {
  var host = location.hostname;
  if (host !== "sotogrowthsystems.com" && host !== "www.sotogrowthsystems.com") return;
  if (window.__sgsGa4) return;
  window.__sgsGa4 = true;
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", "${MEASUREMENT_ID}");
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}";
  document.head.appendChild(s);
})();
`.trim();

export default function GoogleAnalytics() {
  return <script dangerouslySetInnerHTML={{ __html: gaSnippet }} />;
}
