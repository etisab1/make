require('dotenv').config();
const express = require('express');
const { validateSecret, triggerN8nPublish } = require('./webhook');

const app = express();
app.use(express.json());

// Reverdin → n8n : déclenche la publication
app.post('/publish', async (req, res) => {
  if (!validateSecret(req, process.env.N8N_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid webhook secret' });
  }

  try {
    const result = await triggerN8nPublish(req.body);
    res.json({ ok: true, result });
  } catch (err) {
    console.error('[publish]', err.message);
    res.status(502).json({ error: err.message });
  }
});

// n8n → Reverdin : callback après publication
app.post('/webhook/callback', (req, res) => {
  if (!validateSecret(req, process.env.N8N_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid webhook secret' });
  }

  console.log('[callback]', JSON.stringify(req.body, null, 2));
  res.json({ ok: true });
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Reverdin webhook bridge listening on port ${port}`);
  console.log(`  N8N_WEBHOOK_URL    : ${process.env.N8N_WEBHOOK_URL || '(not set)'}`);
  console.log(`  N8N_WEBHOOK_SECRET : ${process.env.N8N_WEBHOOK_SECRET ? '(set)' : '(not set)'}`);
  console.log(`  REVERDIN_PUBLIC_URL: ${process.env.REVERDIN_PUBLIC_URL || '(not set)'}`);
});
