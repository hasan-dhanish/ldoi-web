import type { IncomingMessage, ServerResponse } from 'node:http';
import { getCache } from '@vercel/functions';

type Channel = 'whatsapp' | 'email';

interface QrSessionState {
  id: string;
  channel: Channel;
  name?: string;
  organization?: string;
  need?: string;
  contact?: string;
  notes?: string;
}

const OWNER_WHATSAPP_NUMBER = (
  process.env.WHATSAPP_RECIPIENT || '917904187345'
).replace(/\D/g, '');
const OWNER_EMAIL = process.env.ENQUIRY_TO_EMAIL || 'hasandhanish05@gmail.com';
const CACHE_TTL_SECONDS = 3600;

// Local dev / cold fallback when Runtime Cache is unavailable outside Vercel
const memoryFallback = new Map<string, QrSessionState>();

function buildRedirectTarget(state: QrSessionState): string {
  const name = state.name?.trim();
  const org = state.organization?.trim();
  const need = state.need?.trim();
  const contact = state.contact?.trim();
  const notes = state.notes?.trim();
  const channel: Channel = state.channel === 'email' ? 'email' : 'whatsapp';
  const channelLabel = channel === 'whatsapp' ? 'WhatsApp' : 'Email';

  const hasAny = Boolean(name || org || contact || notes);
  const message = hasAny
    ? [
        `Hey Elldo Tech, I'm ${name || '______'}, from ${org || '______'}. I'm looking for ${need || 'a solution'}. Reach me via ${channelLabel} at ${contact || '______'}.`,
        notes ? `Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    : `Hey Elldo Tech, I'm interested in ${need || 'your solutions'}.`;

  if (channel === 'email') {
    const subject = name
      ? `Elldo Tech Enquiry from ${name}${org ? ` (${org})` : ''}`
      : 'Elldo Tech Enquiry';
    return `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  }

  return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

async function storeState(id: string, state: QrSessionState): Promise<void> {
  memoryFallback.set(id, state);
  try {
    const cache = getCache({ namespace: 'qr-sync' });
    await cache.set(id, state, { ttl: CACHE_TTL_SECONDS, name: 'qr-session' });
  } catch {
    // Fallback to in-memory store when running outside Vercel Runtime Cache
  }
}

async function loadState(id: string): Promise<QrSessionState | null> {
  try {
    const cache = getCache({ namespace: 'qr-sync' });
    const cached = (await cache.get(id)) as QrSessionState | null;
    if (cached) return cached;
  } catch {
    // Ignore when running outside Vercel Runtime Cache
  }
  return memoryFallback.get(id) ?? null;
}

export default async function handler(
  req: IncomingMessage & { body?: unknown; query?: Record<string, string | string[]> },
  res: ServerResponse
) {
  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const rawId = typeof body.id === 'string' ? body.id.trim() : '';
      if (!/^[a-zA-Z0-9_-]{4,16}$/.test(rawId)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: 'Invalid QR session id' }));
        return;
      }

      const state: QrSessionState = {
        id: rawId,
        channel: body.channel === 'email' ? 'email' : 'whatsapp',
        name: typeof body.name === 'string' ? body.name.slice(0, 120) : '',
        organization:
          typeof body.organization === 'string'
            ? body.organization.slice(0, 160)
            : '',
        need: typeof body.need === 'string' ? body.need.slice(0, 160) : '',
        contact:
          typeof body.contact === 'string' ? body.contact.slice(0, 120) : '',
        notes: typeof body.notes === 'string' ? body.notes.slice(0, 500) : '',
      };

      await storeState(rawId, state);

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify({ ok: true, id: rawId }));
      return;
    } catch {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }));
      return;
    }
  }

  if (req.method === 'GET') {
    const url = new URL(req.url || '/', 'http://localhost');
    const queryId = url.searchParams.get('id') || '';
    const id = queryId.trim();

    const stored = /^[a-zA-Z0-9_-]{4,16}$/.test(id)
      ? await loadState(id)
      : null;

    const target = buildRedirectTarget(
      stored ?? { id: id || 'default', channel: 'whatsapp' }
    );

    res.statusCode = 302;
    res.setHeader('Location', target);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.end();
    return;
  }

  res.statusCode = 405;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
