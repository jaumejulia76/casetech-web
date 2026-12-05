// CASETECH · medición anónima. Sin cookies, sin IP, sin datos personales.
import { clean, insert, geo } from "./_lib.mjs";
const TYPES = new Set(["view","section","scroll","banner_open","banner_close","form_focus","form_submit","form_ok","form_invalid","form_fail","cta","leave","sim","video"]);
export const config = { path: "/api/e" };
export default async (req, context) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  try {
    const b = await req.json();
    const type = clean(b.t, 20), sid = clean(b.s, 24);
    if (!TYPES.has(type) || !sid) return new Response(null, { status: 204 });
    const g = geo(context);
    const ms = Number.isFinite(b.ms) ? Math.min(Math.max(Math.round(b.ms), 0), 86400000) : null;
    await insert("ev", {
      ts: Date.now(), sid, type, detail: clean(b.d, 80), country: clean(g.country, 4), region: clean(g.region, 60),
      city: clean(g.city, 60), device: b.m === 1 ? "movil" : "escritorio", ref: clean(b.r, 80), ms,
    });
  } catch (e) { /* nunca romper la web */ }
  return new Response(null, { status: 204 });
};
