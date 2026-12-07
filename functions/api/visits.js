// GET  /api/visits -> { count }        the total so far
// POST /api/visits -> { count }        count this visit (the page sends it once per browser session)
// No cookies, no IP or user agent stored: the only thing kept is one number.
export async function onRequest({ request, env }) {
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response(JSON.stringify({ error: "method not allowed" }), { status: 405, headers });
  }
  let count = Number(await env.VISITS.get("total")) || 0;
  // only count real page visits: the site sends this header; plain link previews and crawlers do not
  if (request.method === "POST" && request.headers.get("x-visit") === "1") {
    count += 1;
    await env.VISITS.put("total", String(count));
  }
  return new Response(JSON.stringify({ count }), { headers });
}
