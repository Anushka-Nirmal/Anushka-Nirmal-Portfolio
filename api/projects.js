/**
 * GET /api/projects
 *
 * Returns all projects ordered by sort_order, with public caching.
 * Uses the publishable (anon) key — RLS allows public SELECT.
 */

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/projects?select=*&order=sort_order.asc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error('Supabase projects error:', response.status, detail);
      return res.status(502).json({ error: 'Failed to fetch projects' });
    }

    const data = await response.json();

    // Cache for 60s on CDN, 30s in browser
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120, max-age=30');
    return res.status(200).json(data);
  } catch (err) {
    console.error('Projects fetch error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
