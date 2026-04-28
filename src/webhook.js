const crypto = require('crypto');

function validateSecret(req, secret) {
  const received = req.headers['x-webhook-secret'];
  if (!secret) return true; // pas de secret configuré → pas de validation
  if (!received) return false;
  return crypto.timingSafeEqual(Buffer.from(received), Buffer.from(secret));
}

async function triggerN8nPublish(payload) {
  const url = process.env.N8N_WEBHOOK_URL;
  const secret = process.env.N8N_WEBHOOK_SECRET;
  const publicUrl = process.env.REVERDIN_PUBLIC_URL;

  if (!url) throw new Error('N8N_WEBHOOK_URL is not set');

  const body = {
    ...payload,
    callbackUrl: `${publicUrl}/webhook/callback`,
  };

  const headers = { 'Content-Type': 'application/json' };
  if (secret) headers['x-webhook-secret'] = secret;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`n8n responded ${res.status}: ${text}`);
  }

  return res.json().catch(() => ({}));
}

module.exports = { validateSecret, triggerN8nPublish };
