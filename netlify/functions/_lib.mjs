import { CFG } from "./_config.mjs";
export const clean = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").slice(0, n) : null);
const SVC = () => process.env.SUPABASE_SERVICE_KEY || "";
const KEY = () => SVC() || CFG.anon;
const base = () => (process.env.SUPABASE_URL || CFG.url).replace(/\/$/, "");
const hdr = () => ({
  apikey: KEY(),
  Authorization: "Bearer " + KEY(),
  "Content-Type": "application/json",
});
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
