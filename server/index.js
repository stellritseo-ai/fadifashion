import 'dotenv/config';
import express from 'express';
import nodemailer from 'nodemailer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const {
  PORT = '8787',
  ALLOWED_ORIGINS = '',
  SMTP_HOST = 'smtp.zoho.com',
  SMTP_PORT = '465',
  SMTP_SECURE = 'true',
  SMTP_USER,
  SMTP_PASS,
  MAIL_TO,
  MAIL_FROM_NAME = 'Fadi Fashion Website',
} = process.env;

if (!SMTP_USER || !SMTP_PASS || !MAIL_TO) {
  console.error('Missing SMTP_USER, SMTP_PASS or MAIL_TO in .env – copy .env.example to .env first.');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  secure: SMTP_SECURE === 'true',
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

/* ---------- helpers ---------- */
const FORM_TYPES = {
  booking: { subject: 'New Booking Request', title: 'New Booking Request (service popup)' },
  contact: { subject: 'New Contact Message', title: 'New Contact Us Message' },
  appointment: { subject: 'New Appointment Inquiry', title: 'New Appointment Inquiry (home page form)' },
};

const clean = (v, max = 2000) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .trim()
    .slice(0, max);

const oneLine = (v, max = 200) => clean(v, max).replace(/[\r\n]+/g, ' ');

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* simple in-memory rate limit: 6 submissions / 10 min / IP */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  if (list.length >= 6) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

function buildMail(type, fields, meta) {
  const cfg = FORM_TYPES[type];
  const rows = fields.filter((f) => f.value);
  const text =
    `${cfg.title}\n${'-'.repeat(cfg.title.length)}\n` +
    rows.map((f) => `${f.label}: ${f.value}`).join('\n') +
    `\n\nSent from ${meta.origin || 'website'} at ${meta.when}`;
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#faf5fb;padding:24px">
    <div style="max-width:600px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e7dfe9">
      <div style="background:#b30f91;color:#fff;padding:18px 24px;font-size:18px;font-weight:700">${esc(cfg.title)}</div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#291e1a">
        ${rows
          .map(
            (f) => `<tr>
          <td style="padding:12px 24px;border-bottom:1px solid #f0e8f2;width:170px;color:#6b6470;vertical-align:top">${esc(f.label)}</td>
          <td style="padding:12px 24px;border-bottom:1px solid #f0e8f2;font-weight:600;white-space:pre-wrap">${esc(f.value)}</td></tr>`
          )
          .join('')}
      </table>
      <div style="padding:14px 24px;font-size:12px;color:#8a8190">Sent from ${esc(meta.origin || 'website')} • ${esc(meta.when)}</div>
    </div>
  </div>`;
  return { text, html };
}

/* ---------- app ---------- */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

const allowed = ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/submit', async (req, res) => {
  try {
    const body = req.body || {};
    const type = clean(body.formType, 30);

    if (!FORM_TYPES[type]) return res.status(400).json({ ok: false, error: 'Unknown form.' });

    // honeypot – bots fill hidden fields. Pretend success.
    if (clean(body.website)) return res.json({ ok: true });

    if (rateLimited(req.ip)) {
      return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
    }

    const f = body.fields && typeof body.fields === 'object' ? body.fields : {};
    const fields = Object.entries(f)
      .slice(0, 20)
      .map(([label, value]) => ({ label: oneLine(label, 60), value: clean(value, 2000) }))
      .filter((x) => x.label);

    if (!fields.some((x) => x.value)) {
      return res.status(400).json({ ok: false, error: 'The form is empty.' });
    }

    const visitorEmail = oneLine(body.replyTo, 200);
    const validEmail = EMAIL_RE.test(visitorEmail) ? visitorEmail : undefined;
    const visitorName = oneLine(body.visitorName, 80);

    const meta = {
      origin: oneLine(req.headers.origin || req.headers.referer || '', 200),
      when: new Date().toLocaleString('en-US', { timeZone: 'America/Chicago', timeZoneName: 'short' }),
    };
    const { text, html } = buildMail(type, fields, meta);

    await transporter.sendMail({
      from: `"${oneLine(MAIL_FROM_NAME, 60).replace(/"/g, '')}" <${SMTP_USER}>`,
      to: MAIL_TO,
      replyTo: validEmail ? (visitorName ? `"${visitorName.replace(/"/g, '')}" <${validEmail}>` : validEmail) : undefined,
      subject: `${FORM_TYPES[type].subject}${visitorName ? ` – ${visitorName}` : ''}`,
      text,
      html,
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Mail error:', err.code || '', err.message);
    res.status(502).json({ ok: false, error: 'We could not send your message right now. Please call us instead.' });
  }
});

/* serve the built site when running in production (npm run build && npm start) */
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

app.listen(Number(PORT), () => {
  console.log(`Fadi Fashion API listening on http://localhost:${PORT} (mail → ${MAIL_TO})`);
});
