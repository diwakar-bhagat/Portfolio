// GET /readme/foot-light.svg and /readme/foot-dark.svg: the README footer with today's visit count.
// The drawing is pre-rendered at build time (dist/readme/foot-*.tpl.svg, src/readme/render.ts) with
// "__COUNT__" where the number goes; this only reads the count from KV and fills it in.
// Everything else under /readme/ is a static file.
export async function onRequest({ request, env, params, next }) {
  const m = /^foot-(light|dark)\.svg$/.exec(params.file || "");
  if (!m) return next();
  const tpl = await env.ASSETS.fetch(new URL(`/readme/foot-${m[1]}.tpl.svg`, request.url));
  if (!tpl.ok) return new Response("not found", { status: 404 });
  const n = Number(await env.VISITS.get("total")) || 0;
  const text = `${n.toLocaleString("en-US")} ${n === 1 ? "visit" : "visits"}`;
  const svg = (await tpl.text()).replaceAll("__COUNT__", text);
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      // GitHub's image proxy caches anyway; ask it to check back often
      "cache-control": "no-cache, max-age=0, must-revalidate",
    },
  });
}
