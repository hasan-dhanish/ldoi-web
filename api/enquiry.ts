import type { IncomingMessage, ServerResponse } from 'node:http';

type Channel = 'whatsapp' | 'email';

interface EnquiryPayload {
  channel: Channel;
  name: string;
  organization: string;
  need: string;
  contact: string;
  notes?: string;
  source?: string;
}

const DEFAULT_WHATSAPP_RECIPIENT = '917904187345';
const DEFAULT_EMAIL_TO = 'hasandhanish05@gmail.com';

async function readBody(req: IncomingMessage & { body?: unknown }): Promise<EnquiryPayload> {
  if (req.body && typeof req.body === 'object') {
    return req.body as EnquiryPayload;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as EnquiryPayload;
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

async function sendWhatsAppMessage(payload: EnquiryPayload) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const recipient = (process.env.WHATSAPP_RECIPIENT || DEFAULT_WHATSAPP_RECIPIENT).replace(/\D/g, '');
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const templateLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || 'en_US';

  if (!phoneNumberId || !accessToken) {
    const err = new Error('WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN are not configured.');
    (err as Error & { statusCode?: number }).statusCode = 501;
    throw err;
  }

  const summary = [
    `New Elldo Tech Enquiry (${payload.source || 'Website'})`,
    `Name: ${payload.name}`,
    `Organization: ${payload.organization}`,
    `Looking for: ${payload.need}`,
    `Visitor WhatsApp: ${payload.contact}`,
    payload.notes ? `Notes: ${payload.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const body = templateName
    ? {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: payload.name },
                { type: 'text', text: payload.organization },
                { type: 'text', text: payload.need },
                { type: 'text', text: payload.contact },
                { type: 'text', text: payload.notes || 'None' },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { preview_url: false, body: summary },
      };

  const resp = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`WhatsApp API error (${resp.status}): ${errText}`);
  }
}

async function sendEmailMessage(payload: EnquiryPayload) {
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ENQUIRY_EMAIL_TO || DEFAULT_EMAIL_TO;
  const fromEmail =
    process.env.ENQUIRY_EMAIL_FROM || 'Elldo Tech Enquiries <onboarding@resend.dev>';

  if (!resendKey) {
    const err = new Error('RESEND_API_KEY is not configured.');
    (err as Error & { statusCode?: number }).statusCode = 501;
    throw err;
  }

  const textBody = [
    `New Elldo Tech Enquiry (${payload.source || 'Website'})`,
    '',
    `Name: ${payload.name}`,
    `Organization: ${payload.organization}`,
    `Looking for: ${payload.need}`,
    `Visitor Email: ${payload.contact}`,
    payload.notes ? `Notes: ${payload.notes}` : null,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: payload.contact,
      subject: `New Enquiry: ${payload.name} (${payload.organization}) — ${payload.need}`,
      text: textBody,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Email API error (${resp.status}): ${errText}`);
  }
}

async function sendTelegramNotification(payload: EnquiryPayload) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) return;

  const lines = [
    `📩 *New Elldo Tech Enquiry* (${payload.source || 'Website'})`,
    '',
    `*Channel:* ${payload.channel === 'whatsapp' ? 'WhatsApp' : 'Email'}`,
    `*Name:* ${payload.name}`,
    `*Organization:* ${payload.organization}`,
    `*Looking for:* ${payload.need}`,
    `*Contact:* ${payload.contact}`,
    payload.notes ? `*Notes:* ${payload.notes}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');

  const replyButton =
    payload.channel === 'whatsapp'
      ? {
          text: '💬 Reply on WhatsApp',
          url: `https://wa.me/${payload.contact.replace(/\D/g, '')}`,
        }
      : {
          text: '✉️ Reply via Email',
          url: `mailto:${payload.contact}`,
        };

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines,
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[replyButton]],
      },
    }),
  }).catch(() => {});
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const payload = await readBody(req);
    const channel = payload.channel;
    const name = payload.name?.trim();
    const organization = payload.organization?.trim();
    const need = payload.need?.trim();
    const contact = payload.contact?.trim();

    if (
      (channel !== 'whatsapp' && channel !== 'email') ||
      !name ||
      !organization ||
      !need ||
      !contact
    ) {
      sendJson(res, 400, { ok: false, error: 'Missing required enquiry fields.' });
      return;
    }

    const cleanPayload: EnquiryPayload = {
      channel,
      name,
      organization,
      need,
      contact,
      notes: payload.notes?.trim() || undefined,
      source: payload.source?.trim() || undefined,
    };

    // Fire Telegram notification in parallel if configured (never blocks primary delivery)
    const telegramPromise = sendTelegramNotification(cleanPayload);

    if (channel === 'whatsapp') {
      try {
        await sendWhatsAppMessage(cleanPayload);
      } catch (waErr) {
        await telegramPromise;
        throw waErr;
      }
    } else {
      await sendEmailMessage(cleanPayload);
    }

    await telegramPromise;

    sendJson(res, 200, { ok: true, channel });
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
    const message = err instanceof Error ? err.message : 'Failed to deliver enquiry.';
    sendJson(res, statusCode, {
      ok: false,
      notConfigured: statusCode === 501,
      error: message,
    });
  }
}
