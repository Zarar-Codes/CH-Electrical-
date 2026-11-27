import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json({ limit: '6mb' }));

interface EnquiryRecord {
  reference: string;
  receivedAt: string;
  fullName: string;
  email: string;
  phone: string;
  postcode: string;
  serviceCategory: string;
  projectType: 'Residential' | 'Commercial';
  description: string;
  attachmentNames: string[];
  webhookForwarded: boolean;
}

const recentSubmissions = new Map<string, number[]>();
const storedEnquiries: EnquiryRecord[] = [];

const ALLOWED_SERVICES = new Set([
  'Solar & Renewable Energy',
  'Electrical Rewiring & Property Renovations',
  'EV Charging Installations',
  'Electrical Inspections & Testing (EICR)',
  'Consumer Units & General Electrical Work',
  'Other / General Electrical Enquiry',
]);

const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s()-]{8,20}$/;

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const timestamps = (recentSubmissions.get(clientKey) ?? []).filter(
    (ts) => now - ts < windowMs,
  );
  if (timestamps.length >= 6) {
    recentSubmissions.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  recentSubmissions.set(clientKey, timestamps);
  return false;
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    enquiryWebhookConfigured: Boolean(process.env.ENQUIRY_WEBHOOK_URL),
  });
});

app.post('/api/enquiries', async (req, res) => {
  const ip =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';

  const body = req.body ?? {};

  // Honeypot spam trap: silently acknowledge bots without storing.
  if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
    res.status(200).json({
      ok: true,
      reference: 'CH-RECEIVED',
      deliveryMode: 'captured',
      message: 'Your quotation enquiry has been received.',
    });
    return;
  }

  // Minimum human form-fill timing check (2 seconds).
  const formLoadedAt = Number(body.formLoadedAt);
  if (Number.isFinite(formLoadedAt) && Date.now() - formLoadedAt < 1500) {
    res.status(400).json({
      ok: false,
      error: 'Please review your enquiry details before submitting.',
    });
    return;
  }

  if (isRateLimited(ip)) {
    res.status(429).json({
      ok: false,
      error: 'Too many quotation requests from this connection. Please try again shortly.',
    });
    return;
  }

  const fullName = String(body.fullName ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const postcode = String(body.postcode ?? '').trim().toUpperCase();
  const serviceCategory = String(body.serviceCategory ?? '').trim();
  const projectType = body.projectType === 'Commercial' ? 'Commercial' : 'Residential';
  const description = String(body.description ?? '').trim();
  const privacyAccepted = Boolean(body.privacyAccepted);

  const fieldErrors: Record<string, string> = {};

  if (fullName.length < 2 || fullName.length > 100) {
    fieldErrors.fullName = 'Please enter your full name.';
  }
  if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  if (!PHONE_REGEX.test(phone)) {
    fieldErrors.phone = 'Please enter a valid UK telephone or mobile number.';
  }
  if (!UK_POSTCODE_REGEX.test(postcode)) {
    fieldErrors.postcode = 'Please enter a valid UK postcode (for example, SO14 0PH).';
  }
  if (!ALLOWED_SERVICES.has(serviceCategory)) {
    fieldErrors.serviceCategory = 'Please select the electrical service you require.';
  }
  if (description.length < 12 || description.length > 2500) {
    fieldErrors.description =
      'Please include a brief overview of your project (at least 12 characters).';
  }
  if (!privacyAccepted) {
    fieldErrors.privacyAccepted =
      'Please confirm that we may use these details to respond to your quotation request.';
  }

  const rawAttachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 3) : [];
  const attachmentNames: string[] = [];
  for (const item of rawAttachments) {
    if (
      item &&
      typeof item.name === 'string' &&
      typeof item.size === 'number' &&
      item.size > 0 &&
      item.size <= 5 * 1024 * 1024
    ) {
      attachmentNames.push(item.name.slice(0, 120));
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fieldErrors,
    });
    return;
  }

  const randomCode = Math.floor(100000 + Math.random() * 900000);
  const reference = `CH-${randomCode}`;
  const receivedAt = new Date().toISOString();

  let webhookForwarded = false;
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();
  if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          receivedAt,
          fullName,
          email,
          phone,
          postcode,
          serviceCategory,
          projectType,
          description,
          attachmentNames,
        }),
      });
      webhookForwarded = response.ok;
    } catch {
      webhookForwarded = false;
    }
  }

  const record: EnquiryRecord = {
    reference,
    receivedAt,
    fullName,
    email,
    phone,
    postcode,
    serviceCategory,
    projectType,
    description,
    attachmentNames,
    webhookForwarded,
  };

  storedEnquiries.push(record);
  if (storedEnquiries.length > 200) {
    storedEnquiries.shift();
  }

  res.status(201).json({
    ok: true,
    reference,
    receivedAt,
    deliveryMode: webhookForwarded ? 'forwarded' : 'endpoint-ready',
    message: webhookForwarded
      ? 'Your quotation enquiry has been received and forwarded to the CH Electrical Contractor team.'
      : 'Your quotation enquiry has been validated and logged by the application endpoint. Connect ENQUIRY_WEBHOOK_URL in your hosting environment to dispatch enquiries directly to your inbox or CRM.',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CH Electrical Contractor server listening on http://localhost:${PORT}`);
  });
}

startServer();
