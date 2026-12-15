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

/**
 * Builds the full conversational redirect URL ("Hey Elldo Tech, I'm ...")
 * matching the Contact Us form copy.
 */
export function buildQrRedirectUrl(payload: {
  channel: EnquiryChannel;
  name?: string;
  organization?: string;
  need?: string;
  contact?: string;
  notes?: string;
}): string {
  const name = payload.name?.trim();
  const org = payload.organization?.trim();
  const need = payload.need?.trim();
  const contact = payload.contact?.trim();
  const notes = payload.notes?.trim();
  const channelLabel = payload.channel === 'whatsapp' ? 'WhatsApp' : 'Email';

  const hasAny = Boolean(name || org || contact || notes);
  const message = hasAny
    ? [
        `Hey Elldo Tech, I'm ${name || '______'}, from ${org || '______'}. I'm looking for ${need || 'a solution'}. Reach me via ${channelLabel} at ${contact || '______'}.`,
        notes ? `Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    : `Hey Elldo Tech, I'm interested in ${need || 'your solutions'}.`;

  if (payload.channel === 'whatsapp') {
    return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  const subject = name
    ? `Elldo Tech Enquiry from ${name}${org ? ` (${org})` : ''}`
    : 'Elldo Tech Enquiry';

  return `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function generateQrSessionId(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function buildShortQrUrl(id: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ldoi-web.vercel.app';
  // Uppercase URL enables QR Alphanumeric mode (Version 2, 25x25 instead of 29x29+)
  return `${origin}/Q/${id}`.toUpperCase();
}

export async function syncQrSessionState(payload: {
  id: string;
  channel: EnquiryChannel;
  name?: string;
  organization?: string;
  need?: string;
  contact?: string;
  notes?: string;
}): Promise<boolean> {
  try {
    const resp = await fetch('/api/q', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return resp.ok;
  } catch {
    return false;
  }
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

    // Static hosting (GitHub Pages) or local `vite dev` without serverless functions returns 404/405
    if (resp.status === 404 || resp.status === 405) {
      return {
        ok: true,
        mode: 'fallback',
        fallbackUrl: buildFallbackUrl(payload),
      };
    }

    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    return {
      ok: false,
      error: data.error || `Delivery failed (${resp.status})`,
    };
  } catch {
    return {
      ok: true,
      mode: 'fallback',
      fallbackUrl: buildFallbackUrl(payload),
    };
  }
}
