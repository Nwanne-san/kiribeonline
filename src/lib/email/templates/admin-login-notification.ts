import { renderEmailShell, type EmailShellOutput } from "./shell";

/**
 * Security receipt sent after every successful admin sign-in. Tone is warm
 * and welcoming for the common case (it was you) and then clearly actionable
 * for the uncommon one (it wasn't). The "wasn't you?" instructions are the
 * whole reason the email exists — they stay prominent even as the greeting
 * softens the rest.
 *
 * Location and device labels are best-effort. The OS/browser is parsed from
 * the User-Agent (short list of known matchers; unknowns read as "Unknown"
 * rather than echoing the raw UA) and the location comes from the platform
 * geo headers (Vercel), so both fields degrade to null when we cannot
 * resolve them. Rows with no value are dropped from the receipt.
 */
export function renderAdminLoginNotificationEmail({
  recipientName,
  signedInAtISO,
  device,
  location,
  helpUrl,
  brand = "Kiribé",
}: {
  recipientName?: string | null;
  /** ISO 8601 timestamp of the successful login. */
  signedInAtISO: string;
  device: { browser: string; os: string };
  location: string | null;
  /** Where to point a "wasn't you?" reader. Usually the reset-password page. */
  helpUrl: string;
  brand?: string;
}): EmailShellOutput {
  const firstName = recipientName?.trim().split(/\s+/)[0] ?? "there";
  const when = formatSignInDate(signedInAtISO);
  const deviceLabel = `${device.browser} on ${device.os}`;
  const whereClause = location ? ` from ${location}` : "";

  return renderEmailShell({
    subject: `Welcome back to ${brand}`,
    preheader: `New sign-in${whereClause} · ${deviceLabel}`,
    kicker: "Sign-in receipt",
    heading: `Welcome back, ${firstName}.`,
    paragraphs: [
      `We noticed a new sign-in to your ${brand} admin account${whereClause ? whereClause : ""}. If that was you, you're all set — no further action needed, and you can close this email.`,
      `If it wasn't you, reset your password straight away. That signs out every active session on this account and blocks further sign-ins until a new password is set. We also recommend enabling two-factor authentication once it's available for an extra layer of security.`,
    ],
    infoRows: [
      { label: "When", value: when },
      { label: "Device", value: deviceLabel },
      ...(location ? [{ label: "Location", value: `${location} (approximate)` }] : []),
    ],
    cta: { label: "Reset password", url: helpUrl },
    brand,
  });
}

/**
 * Human-friendly timestamp for the receipt: e.g. "December 2, 2026, 10:33 AM UTC".
 * Falls back to toUTCString() if Intl is unavailable in the runtime. We deliberately
 * render in UTC because the recipient's timezone isn't known server-side; the label
 * makes it explicit so there's no ambiguity when the reader compares it to their
 * own activity.
 */
function formatSignInDate(iso: string): string {
  const date = new Date(iso);
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "UTC",
    });
    return `${formatter.format(date)} UTC`;
  } catch {
    return date.toUTCString();
  }
}
