/**
 * POST /api/contact
 *
 * Validates and stores a contact-form submission.
 * Uses the SUPABASE_SERVICE_KEY (server-only) so RLS is bypassed for insert.
 *
 * Anti-spam: honeypot field, minimum fill-time, link-count check, IP rate limit.
 */

module.exports = async function handler(req, res) {
  // --- CORS & method guard ---------------------------------------------------
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // --- Environment -----------------------------------------------------------
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // --- Parse body ------------------------------------------------------------
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  // --- Honeypot (hidden field must be empty) ----------------------------------
  if (body.website) {
    // Silently accept to not tip off bots
    return res.status(200).json({ success: true });
  }

  // --- Minimum fill-time (must be ≥ 2 seconds) -------------------------------
  if (body._t) {
    const elapsed = Date.now() - Number(body._t);
    if (elapsed < 2000) {
      return res.status(200).json({ success: true }); // silent discard
    }
  }

  // --- Field validation ------------------------------------------------------
  const name    = String(body.name    || '').trim();
  const email   = String(body.email   || '').trim();
  const subject = String(body.subject || 'Portfolio message').trim();
  const message = String(body.message || '').trim();

  const errors = [];
  if (!name || name.length > 200)                          errors.push('Name is required (max 200 chars).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))          errors.push('A valid email is required.');
  if (subject.length > 300)                                errors.push('Subject is too long (max 300 chars).');
  if (!message || message.length < 10)                     errors.push('Message must be at least 10 characters.');
  if (message.length > 5000)                               errors.push('Message is too long (max 5 000 chars).');

  // Link-count check: more than 3 URLs is likely spam
  const urlCount = (message.match(/https?:\/\//gi) || []).length;
  if (urlCount > 3) errors.push('Too many links in message.');

  if (errors.length) {
    return res.status(400).json({ error: errors.join(' ') });
  }

  // --- IP rate limit (5 per hour) --------------------------------------------
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  try {
    // Count recent rows
    const countRes = await fetch(
      `${SUPABASE_URL}/rest/v1/rate_limits?ip_address=eq.${encodeURIComponent(ip)}&endpoint=eq./api/contact&created_at=gte.${new Date(Date.now() - 3600000).toISOString()}&select=id`,
      {
        headers: {
          apikey: SUPABASE_SERVICE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
          Prefer: 'count=exact',
        },
      }
    );
    const countHeader = countRes.headers.get('content-range');
    const count = countHeader ? parseInt(countHeader.split('/')[1], 10) : 0;

    if (count >= 5) {
      return res.status(429).json({ error: 'Too many messages. Please try again later.' });
    }

    // Record this attempt
    await fetch(`${SUPABASE_URL}/rest/v1/rate_limits`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ ip_address: ip, endpoint: '/api/contact' }),
    });
  } catch (err) {
    console.error('Rate-limit check failed:', err);
    // Continue — don't block legit users because of a rate-limit error
  }

  // --- Insert into contact_messages ------------------------------------------
  try {
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ name, email, subject, message, ip_address: ip }),
    });

    if (!insertRes.ok) {
      const detail = await insertRes.text();
      console.error('Supabase insert error:', insertRes.status, detail);
      return res.status(500).json({ error: 'Failed to save message. Please try again.' });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Insert fetch error:', err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
