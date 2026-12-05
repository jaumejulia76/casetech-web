import { CFG } from "./_config.mjs";
export const clean = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").slice(0, n) : null);
const SVC = () => { const k = (process.env.SUPABASE_SERVICE_KEY || "").trim(); return k.length >= 30 ? k : ""; }; // ignora claves mal copiadas
const KEY = () => SVC() || CFG.anon;
const base = () => { const u = (process.env.SUPABASE_URL || "").trim(); return (u.startsWith("https://") ? u : CFG.url).replace(/\/$/, ""); };
const hdr = () => {
  const k = KEY();
  const h = { apikey: k, "Content-Type": "application/json" };
  if (!k.startsWith("sb_")) h.Authorization = "Bearer " + k; // las claves nuevas sb_* van solo en apikey
  return h;
};
export async function insert(table, row) {
  const r = await fetch(base() + "/rest/v1/" + table, {
    method: "POST", headers: { ...hdr(), Prefer: SVC() ? "return=representation" : "return=minimal" }, body: JSON.stringify(row),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error("db " + r.status + " " + (await r.text()).slice(0, 200));
  return SVC() ? (await r.json())[0] : {};
}
export async function patch(table, id, row) {
  if (!SVC() || !id) return; // con la clave pública solo se puede añadir, no editar
  await fetch(base() + "/rest/v1/" + table + "?id=eq." + id, {
    method: "PATCH", headers: hdr(), body: JSON.stringify(row), signal: AbortSignal.timeout(8000),
  });
}
export const geo = (context) => {
  const g = (context && context.geo) || {};
  return { country: g.country && g.country.code, region: g.subdivision && g.subdivision.name, city: g.city };
};
