// CASETECH · medición anónima. Sin cookies, sin IP, sin datos personales.
const TYPES = new Set(["view","section","scroll","banner_open","banner_close","form_focus","form_submit","form_ok","form_invalid","form_fail","cta","leave","sim","video"]);
const clean = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").slice(0, n) : null);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/e") {
      if (request.method !== "POST") return new Response(null, { status: 405 });
      try {
        const b = await request.json();
        const type = clean(b.t, 20);
        const sid = clean(b.s, 24);
        if (!TYPES.has(type) || !sid) return new Response(null, { status: 204 });
        const cf = request.cf || {};
        const ms = Number.isFinite(b.ms) ? Math.min(Math.max(Math.round(b.ms), 0), 86400000) : null;
        await env.DB.prepare(
          "INSERT INTO ev (ts,sid,type,detail,country,region,city,device,ref,ms) VALUES (?,?,?,?,?,?,?,?,?,?)"
        ).bind(
          Date.now(), sid, type, clean(b.d, 80), clean(cf.country, 4), clean(cf.region, 60),
          clean(cf.city, 60), b.m === 1 ? "movil" : "escritorio", clean(b.r, 80), ms
        ).run();
      } catch (e) { /* nunca romper la web */ }
      return new Response(null, { status: 204 });
    }
    return env.ASSETS.fetch(request);
  },
};
