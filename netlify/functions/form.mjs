// CASETECH · formularios: se guardan en la base de datos y se avisa a info@casetech.es
import { clean, insert, patch, geo } from "./_lib.mjs";
export const config = { path: "/api/form" };
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function avisar(f) {
  // 1) Resend (si hay clave) · 2) FormSubmit como respaldo
  if (process.env.RESEND_API_KEY) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Casetech Web <onboarding@resend.dev>",
        to: [process.env.MAIL_TO || "info@casetech.es"],
        reply_to: f.email,
        subject: f.origen + " – " + f.nombre,
        text: Object.entries({ nombre: f.nombre, email: f.email, telefono: f.telefono, empresa: f.empresa, perfil: f.perfil,
          unidades: f.unidades, mensaje: f.mensaje, acepta_novedades: f.marketing ? "SÍ (consentimiento comercial)" : "NO",
          origen: f.origen, pagina: f.pagina }).map(([k, v]) => k + ": " + (v || "")).join("\n"),
      }),
      signal: AbortSignal.timeout(12000),
    });
    return { ok: r.ok, info: "resend " + r.status + " " + (await r.text()).slice(0, 200) };
  }
  const r = await fetch("https://formsubmit.co/ajax/info@casetech.es", {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ nombre: f.nombre, email: f.email, telefono: f.telefono || "", empresa: f.empresa || "", perfil: f.perfil || "",
      unidades: f.unidades || "", mensaje: f.mensaje || "", acepta_novedades: f.marketing ? "SÍ (consentimiento comercial)" : "NO",
      origen: f.origen, pagina: f.pagina, _subject: f.origen + " – " + f.nombre, _replyto: f.email, _template: "table", _captcha: "false" }),
    signal: AbortSignal.timeout(12000),
  });
  const tx = await r.text(); let j = {}; try { j = JSON.parse(tx); } catch (e) {}
  return { ok: r.ok && String(j.success) === "true", info: (r.status + " " + tx).slice(0, 300) };
}

export default async (req, context) => {
  if (req.method === "GET" && new URL(req.url).searchParams.has("diag")) { // TEMPORAL: diagnóstico sin datos ni claves
    const u = process.env.SUPABASE_URL || "", k = process.env.SUPABASE_SERVICE_KEY || "";
    const o = { url_definida: !!u, url_empieza_https: u.startsWith("https://"), url_acaba_supabase_co: /\.supabase\.co\/?$/.test(u),
      url_con_espacios: u !== u.trim(), clave_definida: !!k, clave_longitud: k.length, clave_con_espacios: k !== k.trim(),
      clave_tipo: k.startsWith("eyJ") ? "jwt (service_role o anon)" : k.startsWith("sb_secret_") ? "sb_secret" : k.startsWith("sb_publishable_") ? "PUBLISHABLE (incorrecta)" : "desconocida" };
    try { const r = await fetch(u.trim().replace(/\/$/, "") + "/rest/v1/forms?select=id&limit=1", { headers: { apikey: k.trim(), Authorization: "Bearer " + k.trim() }, signal: AbortSignal.timeout(8000) });
      o.supabase_estado = r.status; o.supabase_msg = r.ok ? "ok" : (await r.text()).slice(0, 160); } catch (e) { o.supabase_error = String(e).slice(0, 160); }
    try { await insert("ev", { ts: Date.now(), sid: "selftest", type: "view", detail: "diag", device: "escritorio" }); o.prueba_insercion = "ok"; }
    catch (e) { o.prueba_insercion = String(e).slice(0, 300); }
    return J(o);
  }
  if (req.method !== "POST") return J({ ok: false }, 405);
  try {
    const b = await req.json();
    if (b.web) return J({ ok: true }); // trampa antispam
    const nombre = clean(b.nombre, 100), email = clean(b.email, 150);
    if (!nombre || !email || !/^\S+@\S+\.\S+$/.test(email)) return J({ ok: false }, 400);
    const f = { origen: clean(b.origen, 60), nombre, email, telefono: clean(b.telefono, 40), empresa: clean(b.empresa, 120),
      perfil: clean(b.perfil, 60), unidades: clean(b.unidades, 30), mensaje: clean(b.mensaje, 2000), marketing: b.marketing ? 1 : 0, pagina: clean(b.pagina, 200) };
    const g = geo(context);
    const row = await insert("forms", { ts: Date.now(), ...f, country: clean(g.country, 4), city: clean(g.city, 60), mail_ok: 0 });
    try { const m = await avisar(f); await patch("forms", row.id, { mail_ok: m.ok ? 1 : 0, mail_info: m.info }); }
    catch (e) { try { await patch("forms", row.id, { mail_info: "error: " + String(e).slice(0, 200) }); } catch (x) {} }
    return J({ ok: true });
  } catch (e) { return J({ ok: false }, 500); }
};
