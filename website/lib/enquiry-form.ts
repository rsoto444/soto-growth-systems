// The General Enquiry form on /contact/ and the service pages, built to the
// field list the owner wrote on the WordPress page. Plain HTML: it posts to
// /api/lead with no JavaScript, which forwards it to GoHighLevel.
//
// SMS consent (Twilio 10DLC, 30 December 2026): two separate optional boxes,
// both unchecked and never required, directly under Phone. Informational and
// marketing texts need their own agreement. /api/lead turns a missing box
// into "no" and keeps the existing sms_consent fields for GoHighLevel.
export { SMS_INFORMATIONAL_CONSENT_TEXT, SMS_MARKETING_CONSENT_TEXT } from "./sms-consent";
import { SMS_INFORMATIONAL_CONSENT_TEXT, SMS_MARKETING_CONSENT_TEXT } from "./sms-consent";

const policyLinks =
  ' See our <a href="/privacy-policy/">Privacy Policy</a> and <a href="/terms-of-use/">Terms of Use</a>.';

const smsChecks = `
      <div class="sgsx-check sgsx-check--sms"><input id="ef-sms-informational" name="sms_informational_consent" type="checkbox" value="yes"><label for="ef-sms-informational">${SMS_INFORMATIONAL_CONSENT_TEXT}${policyLinks}</label></div>
      <div class="sgsx-check sgsx-check--sms"><input id="ef-sms-marketing" name="sms_marketing_consent" type="checkbox" value="yes"><label for="ef-sms-marketing">${SMS_MARKETING_CONSENT_TEXT}${policyLinks}</label></div>`;

const options = (list: string[]) =>
  ['<option value="" disabled selected>Select one</option>', ...list.map((o) => `<option>${o}</option>`)].join("");

export const enquiryFormHtml = `
<form class="sgsx-form" action="/api/lead/" method="post">
  <input type="hidden" name="form" value="general_enquiry">
  <input type="hidden" name="fs_e" value="">
  <div class="sgsx-trap" aria-hidden="true"><label for="fax_number_2">Fax number</label><input type="text" id="fax_number_2" name="fax_number_2" tabindex="-1" autocomplete="off"></div>
  <div class="sgsx-form-grid">
    <div class="sgsx-field"><label for="ef-name">Name</label><input id="ef-name" name="name" type="text" autocomplete="name" required></div>
    <div class="sgsx-field"><label for="ef-email">Business email</label><input id="ef-email" name="email" type="email" autocomplete="email" required></div>
    <div class="sgsx-field"><label for="ef-company">Company</label><input id="ef-company" name="company_name" type="text" autocomplete="organization" required></div>
    <div class="sgsx-field"><label for="ef-website">Website</label><input id="ef-website" name="website" type="text" inputmode="url" autocomplete="url" required></div>
    <div class="sgsx-field sgsx-field--full">
      <label for="ef-phone">Phone</label><input id="ef-phone" name="phone" type="tel" autocomplete="tel" minlength="10" required>
      ${smsChecks}
      <p class="sgs-note">We call this number about your request.</p>
    </div>
    <div class="sgsx-field"><label for="ef-revenue">Annual revenue range</label><select id="ef-revenue" name="revenue_range" required>${options(["Under $500K", "$500K–$1M", "$1M–$5M", "$5M–$10M", "Over $10M"])}</select></div>
    <div class="sgsx-field"><label for="ef-help">How can we help</label><select id="ef-help" name="help_topic" required>${options(["Growth Leak Score question", "Professional Assessment", "Implementation options", "Partnership", "Something else"])}</select></div>
    <div class="sgsx-field sgsx-field--full"><label for="ef-constraint">What is your biggest growth constraint right now</label><textarea id="ef-constraint" name="growth_constraint" rows="5" minlength="10" required></textarea></div>
  </div>
  <div class="sgsx-check"><input id="ef-privacy" name="privacy_consent" type="checkbox" value="yes" required><label for="ef-privacy">I agree to the <a href="/privacy-policy/">Privacy Policy</a></label></div>
  <button type="submit" class="sgs-btn sgs-btn--primary">Send Message</button>
</form>
<script>(function(){var s=document.currentScript,f=s&&s.previousElementSibling,t=performance.now();if(f&&f.elements&&f.elements.fs_e)f.addEventListener("submit",function(){f.elements.fs_e.value=String(Math.round(performance.now()-t));});})();</script><script>(function(){
var s=document.currentScript,f=s&&s.previousElementSibling;while(f&&f.tagName!=='FORM')f=f.previousElementSibling;
if(!f||f.tagName!=="FORM")return;
var first=null;
function id(el){return (el.id||el.name)+"-"+"usability-error";}
function clear(el){
 var e=document.getElementById(id(el));
 if(e)e.remove();
 el.removeAttribute("aria-invalid");
 var d=(el.getAttribute("aria-describedby")||"").split(" ").filter(function(x){return x&&x!==id(el);});
 if(d.length)el.setAttribute("aria-describedby",d.join(" "));else el.removeAttribute("aria-describedby");
}
function label(el){
 var l=el.labels&&el.labels[0];
 return (l?l.textContent:el.name||"this field").trim();
}
function message(el){
 var n=el.name,v=el.validity;
 var messages={
  name:"Enter your name.",
  email:"Enter an email like name@example.com.",
  company_name:"Enter your company name.",
  website:"Enter your website address.",
  phone:"Enter a phone number like 801-555-0123.",
  revenue_range:"Choose your annual revenue range.",
  help_topic:"Choose how we can help.",
  growth_constraint:"Tell us your biggest growth constraint.",
  privacy_consent:"Please check this box to continue."
 };
 if(v.tooShort)return "Enter at least "+el.minLength+" characters.";
 return messages[n]||("Complete "+label(el).toLowerCase()+".");
}
var timer=null;
f.addEventListener("invalid",function(ev){
 var el=ev.target;
 if(!el||!el.validity)return;
 ev.preventDefault();
 clear(el);
 var e=document.createElement("span");
 e.id=id(el);e.className="usability-field-error";e.textContent=message(el);
 e.setAttribute("aria-live","polite");
 var wrap=el.closest(".sgsx-check,.check,fieldset > div");
 if((el.type==="checkbox"||el.type==="radio")&&wrap)wrap.appendChild(e);
 else if(el.parentElement&&el.parentElement.tagName==="LABEL")el.parentElement.appendChild(e);
 else el.insertAdjacentElement("afterend",e);
 el.setAttribute("aria-invalid","true");
 var d=el.getAttribute("aria-describedby");
 el.setAttribute("aria-describedby",(d?d+" ":"")+e.id);
 if(!first){
  first=el;
  timer=setTimeout(function(){if(first)first.focus();first=null;},0);
 }
},true);
function update(ev){var el=ev.target;if(el&&el.validity&&el.validity.valid)clear(el);}
f.addEventListener("input",update);f.addEventListener("change",update);
})();</script>`;
