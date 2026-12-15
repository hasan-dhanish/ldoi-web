export type EnquiryChannel = 'whatsapp' | 'email';

export const OWNER_WHATSAPP_NUMBER = '917904187345';
export const OWNER_EMAIL = 'hasandhanish05@gmail.com';

export interface EnquirySubmission {
  channel: EnquiryChannel;
  name: string;
  organization: string;
  need: string;
  contact: string;
  notes?: string;
  source?: string;
}

export interface EnquiryResult {
  ok: boolean;
  mode?: 'api' | 'fallback';
  fallbackUrl?: string;
  error?: string;
}

export function buildFallbackUrl(payload: EnquirySubmission): string {
  const lines = [
    `Hi Elldo Tech, I'm ${payload.name} from ${payload.organization}.`,
    `I'm looking for ${payload.need}.`,
    payload.channel === 'whatsapp'
      ? `My WhatsApp: ${payload.contact}`
      : `My Email: ${payload.contact}`,
    payload.notes ? `Notes: ${payload.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  if (payload.channel === 'whatsapp') {
    return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`;
  }

  const subject = encodeURIComponent(
    `Elldo Tech Enquiry from ${payload.name} (${payload.organization})`
  );
  const body = encodeURIComponent(lines);
  return `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
}

export async function submitEnquiry(
  payload: EnquirySubmission
): Promise<EnquiryResult> {
  const endpoint =
    (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined)?.trim() ||
    '/api/enquiry';

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (resp.ok) {
      return { ok: true, mode: 'api' };
    }

    // For WhatsApp, fall back to pre-filled wa.me link when Cloud API isn't configured.
    // For Email, never open a mailto: browser popup — require /api/enquiry.
    if (resp.status === 404 || resp.status === 405 || resp.status === 501) {
      if (payload.channel === 'whatsapp') {
        return {
          ok: true,
          mode: 'fallback',
          fallbackUrl: buildFallbackUrl(payload),
        };
      }
      const data = (await resp.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        error:
          data.error ||
          'Email service is not configured yet. Add RESEND_API_KEY in Vercel.',
      };
    }

    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    return {
      ok: false,
      error: data.error || `Delivery failed (${resp.status})`,
    };
  } catch {
    if (payload.channel === 'whatsapp') {
      return {
        ok: true,
        mode: 'fallback',
        fallbackUrl: buildFallbackUrl(payload),
      };
    }
    return {
      ok: false,
      error: 'Could not reach the email API. Please try again.',
    };
  }
}
