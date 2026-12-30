// Exact SMS checkbox wording. Informational and marketing texts each need
// their own optional agreement (Twilio 10DLC error 30913).
export const SMS_INFORMATIONAL_CONSENT_TEXT =
  "I agree to receive informational text messages from Soto Growth Systems about my inquiry and booked calls (such as confirmations and reminders) at the phone number provided. Consent is not a condition of purchase. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help.";

export const SMS_MARKETING_CONSENT_TEXT =
  "I agree to receive marketing text messages from Soto Growth Systems, such as offers and updates about our services, at the phone number provided. Consent is not a condition of purchase. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help.";

const yesNo = (v: unknown) => (v === "yes" ? "yes" : "no");

// Forms with the SMS boxes: an unticked box sends nothing, so record "no".
// Keep the exact wording and time with every lead. sms_consent stays for the
// existing GoHighLevel mapping and follows marketing consent, because that
// workflow tags marketing opt-in. Informational consent is stored separately.
export function applySmsConsent(payload: Record<string, unknown>, at = new Date().toISOString()): Record<string, unknown> {
  const informational = yesNo(payload.sms_informational_consent);
  const marketing = yesNo(payload.sms_marketing_consent);
  const agreed = [
    informational === "yes" ? SMS_INFORMATIONAL_CONSENT_TEXT : "",
    marketing === "yes" ? SMS_MARKETING_CONSENT_TEXT : "",
  ].filter(Boolean);
  return {
    ...payload,
    sms_informational_consent: informational,
    sms_informational_consent_text: informational === "yes" ? SMS_INFORMATIONAL_CONSENT_TEXT : "",
    sms_informational_consent_at: informational === "yes" ? at : "",
    sms_marketing_consent: marketing,
    sms_marketing_consent_text: marketing === "yes" ? SMS_MARKETING_CONSENT_TEXT : "",
    sms_marketing_consent_at: marketing === "yes" ? at : "",
    sms_consent: marketing,
    sms_consent_text: agreed.join(" "),
    sms_consent_at: agreed.length ? at : "",
  };
}
