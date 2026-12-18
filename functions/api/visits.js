// GET  /api/visits[?page=tillwright] -> { count, today }   the totals so far
// POST /api/visits[?page=tillwright] -> { count, today }   count this visit (each page sends it once per browser session)
// No cookies, no IP or user agent stored: the only things kept are one all-time number per page
// and one number per page per day ("today" is the calendar day in India, UTC+5:30).
// The home page counts under "total"; the Tillwright demo (/work/tillwright/demo/) under "tillwright".
// Only these names are accepted, so nobody can fill the store with keys of their own.
const PAGES = { "": "total", tillwright: "tillwright" };
const DAY_TTL = 60 * 60 * 24 * 3; // a day's count is only read on that day; keep it a little longer, then let KV drop it

const indiaDay = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

export async function onRequest({ request, env }) {
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response(JSON.stringify({ error: "method not allowed" }), { status: 405, headers });
  }
  const page = new URL(request.url).searchParams.get("page") ?? "";
  const key = Object.hasOwn(PAGES, page) ? PAGES[page] : null; // hasOwn: "constructor" is on every object
  if (!key) return new Response(JSON.stringify({ error: "unknown page" }), { status: 404, headers });
  const dayKey = `${key}:day:${indiaDay()}`;
  const [allTime, day] = await Promise.all([env.VISITS.get(key), env.VISITS.get(dayKey)]);
  let count = Number(allTime) || 0;
  let today = Number(day) || 0;
  // only count real page visits: the site sends this header; plain link previews and crawlers do not
  if (request.method === "POST" && request.headers.get("x-visit") === "1") {
    count += 1;
    today += 1;
    await Promise.all([
      env.VISITS.put(key, String(count)),
      env.VISITS.put(dayKey, String(today), { expirationTtl: DAY_TTL }),
    ]);
  }
  return new Response(JSON.stringify({ count, today }), { headers });
}
