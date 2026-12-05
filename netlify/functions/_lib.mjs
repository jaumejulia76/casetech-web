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

// D1 de Cloudflare por API REST (servidor a servidor: no le afecta el bloqueo de LaLiga).
// Es la base que leen las rutinas de la Oficina Virtual. Requiere CF_API_TOKEN en Netlify.
const CF_ACC = "bac191056df3a0b1c7c1d7b1362e65e9", CF_DB = "16308ae0-b90e-45d8-a9ab-dd2661dc8f54";
export async function d1(sql, params = []) {
  const t = (process.env.CF_API_TOKEN || "").trim();
  if (t.length < 20) throw new Error("sin CF_API_TOKEN");
  const r = await fetch("https://api.cloudflare.com/client/v4/accounts/" + CF_ACC + "/d1/database/" + CF_DB + "/query", {
    method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" },
    body: JSON.stringify({ sql, params }), signal: AbortSignal.timeout(9000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error("d1 " + r.status + " " + JSON.stringify(j.errors || []).slice(0, 160));
  return j.result[0];
}
