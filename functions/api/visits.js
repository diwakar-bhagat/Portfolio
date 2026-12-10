// GET  /api/visits[?page=tillwright] -> { count }   the total so far
// POST /api/visits[?page=tillwright] -> { count }   count this visit (each page sends it once per browser session)
// No cookies, no IP or user agent stored: the only thing kept is one number per page.
// The home page counts under "total"; the Tillwright demo (/work/tillwright/demo/) under "tillwright".
// Only these names are accepted, so nobody can fill the store with keys of their own.
const PAGES = { "": "total", tillwright: "tillwright" };

export async function onRequest({ request, env }) {
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response(JSON.stringify({ error: "method not allowed" }), { status: 405, headers });
  }
  const key = PAGES[new URL(request.url).searchParams.get("page") ?? ""];
  if (!key) return new Response(JSON.stringify({ error: "unknown page" }), { status: 404, headers });
  let count = Number(await env.VISITS.get(key)) || 0;
  // only count real page visits: the site sends this header; plain link previews and crawlers do not
  if (request.method === "POST" && request.headers.get("x-visit") === "1") {
    count += 1;
    await env.VISITS.put(key, String(count));
  }
  return new Response(JSON.stringify({ count }), { headers });
}
