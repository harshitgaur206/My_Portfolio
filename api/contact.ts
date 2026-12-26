import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

interface VercelReq {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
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
const BLOCKED_ACK_LOCAL_PARTS = /^(no[-_.]?reply|mailer[-_.]?daemon|postmaster|bounce|bounces|abuse|donotreply)$/i;
const DEFAULT_FROM = 'Harshit Portfolio <onboarding@resend.dev>';
const DEFAULT_TO = 'hgaur9368@gmail.com';
const SITE_URL = 'https://harshitgaur.is-a.dev';

const ALLOWED_CATEGORIES = new Set([
  'Internship / Role',
  'Project Collaboration',
  'Computer Vision / AI',
  'Full-Stack / Web Build',
  'Embedded / Robotics',
  'Mentorship / Outreach',
  'Speaking / Event Hosting',
  'General Inquiry',
]);

// Anti-spam / auto-reply circuit-breaker thresholds
const MAX_SUBMISSIONS_PER_IP_PER_HOUR = 5;
const MAX_ACKS_PER_IP_PER_HOUR = 2;
const MAX_ACKS_GLOBAL_PER_HOUR = 15;
const MAX_ACKS_GLOBAL_PER_DAY = 50;
const RESEND_TIMEOUT_MS = 8000;

let schemaReadyPromise: Promise<void> | null = null;

function getEnv(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name]?.trim() || undefined;
}

function getHeader(req: VercelReq, name: string): string {
  const headers = req.headers;
  if (!headers) return '';
  const raw = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return raw ?? '';
}

function normalizeHost(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  try {
    return new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`).hostname;
  } catch {
    return null;
  }
}

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return true; // Non-browser curl/health requests
  try {
    const { hostname, protocol } = new URL(origin);
    if (protocol !== 'https:' && protocol !== 'http:') return false;
    const host = hostname.toLowerCase();

    const allowedHosts = new Set<string>([
      'harshitgaur.vercel.app',
      'harshitgaur.is-a.dev',
      'localhost',
      '127.0.0.1',
    ]);

    for (const envKey of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
      const h = normalizeHost(getEnv(envKey));
      if (h) allowedHosts.add(h);
    }

    const extra = getEnv('ALLOWED_ORIGINS');
    if (extra) {
      for (const entry of extra.split(',')) {
        const h = normalizeHost(entry);
        if (h) allowedHosts.add(h);
      }
    }

    return allowedHosts.has(host);
  } catch {
    return false;
  }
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

/** Strict greeting-only first name: strips URLs, symbols, and control chars so spam cannot be reflected. */
function safeGreetingName(fullName: string): string {
  const first = fullName.split(/\s+/)[0] || '';
  const cleaned = first.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ'-]/g, '').slice(0, 32);
  return cleaned || 'there';
}

function extractEmailAddress(header: string): string {
  const match = header.match(/<([^>]+)>/);
  return (match ? match[1] : header).trim().toLowerCase();
}

function isSandboxSender(fromHeader: string): boolean {
  return extractEmailAddress(fromHeader).endsWith('@resend.dev');
}

function shouldSkipAckForAddress(visitorEmail: string, fromHeader: string): boolean {
  const normalized = visitorEmail.trim().toLowerCase();
  const [localPart] = normalized.split('@');
  if (!localPart || BLOCKED_ACK_LOCAL_PARTS.test(localPart)) return true;
  if (normalized === extractEmailAddress(fromHeader)) return true;
  return false;
}

async function hashIp(rawIp: string): Promise<string | null> {
  const ip = rawIp.split(',')[0]?.trim();
  if (!ip) return null;
  const salt = getEnv('IP_HASH_SALT') || 'portfolio-contact-v1';
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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

async function ensureContactTable(databaseUrl: string) {
  const sql = neon(databaseUrl);
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGSERIAL PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          email VARCHAR(254) NOT NULL,
          phone VARCHAR(40),
          category VARCHAR(100) NOT NULL DEFAULT 'General Inquiry',
          preferred_time VARCHAR(120),
          message TEXT NOT NULL,
          ip_hash VARCHAR(64),
          email_sent BOOLEAN NOT NULL DEFAULT FALSE,
          ack_sent BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      // Safe idempotent migration for tables created before anti-spam / auto-reply tracking
      await sql`ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS ip_hash VARCHAR(64)`;
      await sql`ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS ack_sent BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`CREATE INDEX IF NOT EXISTS idx_contact_messages_email_created_at ON contact_messages (LOWER(email), created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created_at ON contact_messages (ip_hash, created_at DESC)`;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
  return sql;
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

  // Block third-party cross-origin browser spam scripts
  const origin = getHeader(req, 'origin');
  if (origin && !isAllowedOrigin(origin)) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return;
  }

  const body = parseBody(req.body);

  // Silent success for bots filling the hidden honeypot field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = typeof body.name === 'string' ? singleLine(body.name, 120) : '';
  const email = typeof body.email === 'string' ? singleLine(body.email, 254).toLowerCase() : '';
  const rawPhone = typeof body.phone === 'string' ? singleLine(body.phone, 40) : '';
  const phone = rawPhone.replace(/[^\d+\s()\-]/g, '').trim();
  const rawCategory =
    typeof body.category === 'string' ? singleLine(body.category, 100) : 'General Inquiry';
  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'General Inquiry';
  const preferredTime =
    typeof body.preferredTime === 'string' ? singleLine(body.preferredTime, 120) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 5000) : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please share your full name (at least 2 characters).' });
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

  const databaseUrl = getEnv('DATABASE_URL');
  const apiKey = getEnv('RESEND_API_KEY') || getEnv('My_Portfolio');

  if (!databaseUrl && !apiKey) {
    res.status(503).json({
      error: 'Contact service is not configured yet.',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  const ipHash = await hashIp(getHeader(req, 'x-forwarded-for') || getHeader(req, 'x-real-ip'));

  // 1. Save submission to Neon Postgres & enforce DB-backed anti-spam limits
  let savedId: string | number | null = null;
  let saved = false;
  let sql: NeonQueryFunction<false, false> | null = null;
  let allowAckByRateLimit = false;

  if (databaseUrl) {
    try {
      const db = await ensureContactTable(databaseUrl);
      sql = db;

      // Per-IP submission cap (blocks automated form floods before calling Resend)
      if (ipHash) {
        const ipRows = (await db`
          SELECT COUNT(*)::int AS count
          FROM contact_messages
          WHERE ip_hash = ${ipHash}
            AND created_at > NOW() - INTERVAL '1 hour'
        `) as Array<{ count: number }>;
        if ((ipRows[0]?.count ?? 0) >= MAX_SUBMISSIONS_PER_IP_PER_HOUR) {
          res.status(429).json({
            error: 'Too many messages sent recently. Please try again in an hour or email directly.',
          });
          return;
        }
      }

      // Short-window idempotent duplicate guard (prevents accidental double sends & rapid replays)
      const dupRows = (await db`
        SELECT id
        FROM contact_messages
        WHERE LOWER(email) = ${email}
          AND message = ${message}
          AND created_at > NOW() - INTERVAL '2 minutes'
        LIMIT 1
      `) as Array<{ id: string | number }>;
      if (dupRows.length > 0) {
        res.status(200).json({ ok: true, duplicate: true, saved: true, id: dupRows[0].id });
        return;
      }

      const rows = (await db`
        INSERT INTO contact_messages (name, email, phone, category, preferred_time, message, ip_hash, email_sent, ack_sent)
        VALUES (${name}, ${email}, ${phone || null}, ${category}, ${preferredTime || null}, ${message}, ${ipHash}, FALSE, FALSE)
        RETURNING id
      `) as Array<{ id: string | number }>;
      savedId = rows[0]?.id ?? null;
      saved = true;

      // Check strict auto-reply rate limits (per email 24h, per IP 1h, global 1h & 24h)
      const [emailAckRows, ipAckRows, globalHourRows, globalDayRows] = (await Promise.all([
        db`
          SELECT COUNT(*)::int AS count
          FROM contact_messages
          WHERE LOWER(email) = ${email}
            AND ack_sent = TRUE
            AND created_at > NOW() - INTERVAL '24 hours'
        `,
        ipHash
          ? db`
              SELECT COUNT(*)::int AS count
              FROM contact_messages
              WHERE ip_hash = ${ipHash}
                AND ack_sent = TRUE
                AND created_at > NOW() - INTERVAL '1 hour'
            `
          : Promise.resolve([{ count: 0 }]),
        db`
          SELECT COUNT(*)::int AS count
          FROM contact_messages
          WHERE ack_sent = TRUE
            AND created_at > NOW() - INTERVAL '1 hour'
        `,
        db`
          SELECT COUNT(*)::int AS count
          FROM contact_messages
          WHERE ack_sent = TRUE
            AND created_at > NOW() - INTERVAL '24 hours'
        `,
      ])) as Array<Array<{ count: number }>>;

      const emailRecentAcks = emailAckRows[0]?.count ?? 0;
      const ipRecentAcks = ipAckRows[0]?.count ?? 0;
      const globalHourAcks = globalHourRows[0]?.count ?? 0;
      const globalDayAcks = globalDayRows[0]?.count ?? 0;

      allowAckByRateLimit =
        emailRecentAcks === 0 &&
        ipRecentAcks < MAX_ACKS_PER_IP_PER_HOUR &&
        globalHourAcks < MAX_ACKS_GLOBAL_PER_HOUR &&
        globalDayAcks < MAX_ACKS_GLOBAL_PER_DAY;
    } catch (err) {
      console.error('Contact DB operation failed:', err instanceof Error ? err.message : 'Unknown error');
    }
  }

  // 2. Dispatch owner notification email via Resend
  let emailed = false;
  let ackSent = false;
  let emailId: string | undefined;

  if (apiKey) {
    const from = getEnv('RESEND_FROM_EMAIL') || DEFAULT_FROM;
    const to = getEnv('CONTACT_TO_EMAIL') || DEFAULT_TO;
    const subject = `[${category}] Message from ${name}`;

    const textLines = [
      'New portfolio contact submission',
      '--------------------------------',
      `Category: ${category}`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || '—'}`,
      `Preferred Time: ${preferredTime || 'Anytime'}`,
      savedId !== null ? `Database ID: #${savedId}` : null,
      '',
      'Message:',
      message,
    ].filter((line): line is string => line !== null);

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
          ${savedId !== null ? `<p style="margin:16px 0 0;font-family:monospace;font-size:11px;color:#7A6355;">Saved to database (row #${escapeHtml(String(savedId))}).</p>` : ''}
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
        signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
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
      } else {
        emailed = true;
        emailId = data.id;
        if (sql && savedId !== null) {
          await sql`UPDATE contact_messages SET email_sent = TRUE WHERE id = ${savedId}`.catch(() => {});
        }
      }
    } catch (err) {
      console.error('Contact email dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
    }

    // 3. Send thank-you / acknowledgement email ONLY when strictly safe:
    //    - Database rate-limit checks MUST pass (prevents bombing any inbox or draining quota)
    //    - Never use Resend sandbox sender for arbitrary external addresses
    //    - Never echo user-submitted message/links (prevents spam/phishing relay)
    const canSendToRecipient =
      !isSandboxSender(from) || email === to.trim().toLowerCase();

    if (
      saved &&
      allowAckByRateLimit &&
      canSendToRecipient &&
      !shouldSkipAckForAddress(email, from)
    ) {
      const greeting = safeGreetingName(name);
      const ackSubject = 'Thanks for reaching out — Harshit Gaur';
      const ackText = [
        `Hi ${greeting},`,
        '',
        `Thanks for reaching out about "${category}". I have received your message and will usually reply within 24–48 hours.`,
        '',
        `If you didn't submit this request, you can safely ignore this email.`,
        '',
        `Best,`,
        `Harshit Gaur`,
        SITE_URL,
      ].join('\n');

      const ackHtml = `
        <div style="font-family:Inter,Arial,sans-serif;background:#FAF4ED;padding:24px;color:#2A1A12;">
          <div style="max-width:560px;margin:0 auto;background:#FFFCF8;border:1px solid #E8DCCD;border-radius:16px;padding:24px;">
            <p style="margin:0 0 10px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#C2500F;">
              Message Received
            </p>
            <h2 style="margin:0 0 14px;font-size:20px;line-height:1.3;color:#2A1A12;">
              Hi ${escapeHtml(greeting)}, thanks for reaching out.
            </h2>
            <p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#2A1A12;">
              I&apos;ve received your note regarding <strong>${escapeHtml(category)}</strong> and will usually reply within <strong>24–48 hours</strong>.
            </p>
            <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:#7A6355;">
              If you didn&apos;t submit this request on my portfolio, you can safely ignore this email.
            </p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#2A1A12;border-top:1px solid #E8DCCD;padding-top:14px;">
              Best,<br />
              <strong>Harshit Gaur</strong><br />
              <a href="${SITE_URL}" style="color:#C2500F;text-decoration:none;">${SITE_URL}</a>
            </p>
          </div>
        </div>
      `.trim();

      try {
        const ackRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
          body: JSON.stringify({
            from,
            to: [email],
            reply_to: to,
            subject: ackSubject,
            text: ackText,
            html: ackHtml,
          }),
        });

        const ackData = (await ackRes.json().catch(() => ({}))) as { message?: string };
        if (!ackRes.ok) {
          console.error('Resend auto-reply error:', ackRes.status, ackData.message || 'Unknown error');
        } else {
          ackSent = true;
          if (sql && savedId !== null) {
            await sql`UPDATE contact_messages SET ack_sent = TRUE WHERE id = ${savedId}`.catch(() => {});
          }
        }
      } catch (err) {
        console.error('Auto-reply dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
      }
    }
  }

  if (saved || emailed) {
    res.status(200).json({ ok: true, saved, emailed, ackSent, id: emailId ?? savedId ?? undefined });
    return;
  }

  res.status(502).json({
    error: 'Unable to save or email your message right now. Please try emailing directly.',
  });
}
