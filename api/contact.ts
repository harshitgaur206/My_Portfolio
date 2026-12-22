interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status(code: number): VercelRes;
  setHeader(name: string, value: string): void;
  json(body: Record<string, unknown>): void;
  end(): void;
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  category?: unknown;
  preferredTime?: unknown;
  message?: unknown;
  website?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_FROM = 'Harshit Portfolio <onboarding@resend.dev>';
const DEFAULT_TO = 'hgaur9368@gmail.com';

function getEnv(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name]?.trim() || undefined;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function singleLine(value: string, maxLen: number): string {
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function parseBody(body: unknown): ContactPayload {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as ContactPayload) : {};
    } catch {
      return {};
    }
  }
  return typeof body === 'object' ? (body as ContactPayload) : {};
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = parseBody(req.body);

  // Silent success for bots filling the hidden honeypot field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = typeof body.name === 'string' ? singleLine(body.name, 120) : '';
  const email = typeof body.email === 'string' ? singleLine(body.email, 254) : '';
  const phone = typeof body.phone === 'string' ? singleLine(body.phone, 40) : '';
  const category =
    typeof body.category === 'string' && body.category.trim()
      ? singleLine(body.category, 100)
      : 'General Inquiry';
  const preferredTime =
    typeof body.preferredTime === 'string' ? singleLine(body.preferredTime, 120) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 5000) : '';

  if (!name) {
    res.status(400).json({ error: 'Please share your full name.' });
    return;
  }
  if (!email || !EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (message.length < 10) {
    res.status(400).json({ error: 'Please add a short description (at least 10 characters).' });
    return;
  }

  const apiKey = getEnv('RESEND_API_KEY');
  if (!apiKey) {
    res.status(503).json({
      error: 'Email service is not configured yet.',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  const from = getEnv('RESEND_FROM_EMAIL') || DEFAULT_FROM;
  const to = getEnv('CONTACT_TO_EMAIL') || DEFAULT_TO;
  const subject = `[${category}] Message from ${name}`;

  const textLines = [
    `New portfolio contact submission`,
    `--------------------------------`,
    `Category: ${category}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || '—'}`,
    `Preferred Time: ${preferredTime || 'Anytime'}`,
    '',
    'Message:',
    message,
  ];

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#FAF4ED;padding:24px;color:#2A1A12;">
      <div style="max-width:600px;margin:0 auto;background:#FFFCF8;border:1px solid #E8DCCD;border-radius:16px;padding:24px;">
        <p style="margin:0 0 8px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#C2500F;">
          Portfolio Contact Form
        </p>
        <h2 style="margin:0 0 18px;font-size:20px;line-height:1.3;color:#2A1A12;">
          ${escapeHtml(category)}
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
          <tr>
            <td style="padding:6px 0;color:#7A6355;width:130px;vertical-align:top;">Name</td>
            <td style="padding:6px 0;color:#2A1A12;font-weight:600;">${escapeHtml(name)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#7A6355;vertical-align:top;">Email</td>
            <td style="padding:6px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#C2500F;text-decoration:none;">${escapeHtml(email)}</a></td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#7A6355;vertical-align:top;">Phone</td>
            <td style="padding:6px 0;color:#2A1A12;">${escapeHtml(phone || '—')}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#7A6355;vertical-align:top;">Preferred Time</td>
            <td style="padding:6px 0;color:#2A1A12;">${escapeHtml(preferredTime || 'Anytime')}</td>
          </tr>
        </table>
        <div style="border-top:1px solid #E8DCCD;padding-top:16px;">
          <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#7A6355;">Message</p>
          <p style="margin:0;font-size:14px;line-height:1.65;color:#2A1A12;white-space:pre-wrap;">${escapeHtml(message)}</p>
        </div>
      </div>
    </div>
  `.trim();

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject,
        text: textLines.join('\n'),
        html,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as { id?: string; message?: string };

    if (!response.ok) {
      console.error('Resend API error:', response.status, data.message || 'Unknown error');
      res.status(502).json({
        error: 'Unable to send your message right now. Please try emailing directly.',
      });
      return;
    }

    res.status(200).json({ ok: true, id: data.id });
  } catch (err) {
    console.error('Contact email dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
    res.status(502).json({
      error: 'Unable to reach the email service right now. Please try emailing directly.',
    });
  }
}
