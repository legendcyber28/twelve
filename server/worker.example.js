/**
 * Minimal proxy for Twelve, for Cloudflare Workers.
 * Deploy it, set GEMINI_API_KEY as a secret, then point the app at it:
 *
 *   VITE_GEMINI_ENDPOINT=https://twelve-proxy.<you>.workers.dev
 *
 * With this in place the browser never holds the Gemini key.
 * Add rate limiting (or a Cloudflare rate limiting rule) before you sell.
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const body = await request.text()
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      },
    )

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  },
}
