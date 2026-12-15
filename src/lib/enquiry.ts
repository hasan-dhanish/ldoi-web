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
 * Builds a compact redirect URL for the Contact Us 3D QR code so the QR
 * stays low-density (fewer modules, easier to scan) while still carrying
 * the selected service and any entered form fields.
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

  const parts: string[] = [];
  if (name) parts.push(`Name: ${name}`);
  if (org) parts.push(`Org: ${org}`);
  if (need) parts.push(`Need: ${need}`);
  if (contact) {
    parts.push(
      payload.channel === 'whatsapp' ? `WA: ${contact}` : `Email: ${contact}`
    );
  }
  if (notes) parts.push(`Note: ${notes}`);

  const text = parts.join('\n');

  if (payload.channel === 'whatsapp') {
    return text
      ? `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
      : `https://wa.me/${OWNER_WHATSAPP_NUMBER}`;
  }

  const subject = name
    ? `Enquiry: ${name}${org ? ` (${org})` : ''}`
    : 'Elldo Tech Enquiry';

  return text
    ? `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
    : `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}`;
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
