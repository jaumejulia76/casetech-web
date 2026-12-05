// CASETECH · formularios: se guardan en la base de datos y se avisa a info@casetech.es
import { clean, insert, patch, d1, geo } from "./_lib.mjs";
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
  if (req.method !== "POST") return J({ ok: false }, 405);
  try {
    const b = await req.json();
    if (b.web) return J({ ok: true }); // trampa antispam
    const nombre = clean(b.nombre, 100), email = clean(b.email, 150);
    if (!nombre || !email || !/^\S+@\S+\.\S+$/.test(email)) return J({ ok: false }, 400);
    const f = { origen: clean(b.origen, 60), nombre, email, telefono: clean(b.telefono, 40), empresa: clean(b.empresa, 120),
      perfil: clean(b.perfil, 60), unidades: clean(b.unidades, 30), mensaje: clean(b.mensaje, 2000), marketing: b.marketing ? 1 : 0, pagina: clean(b.pagina, 200) };
    const g = geo(context);
    const reg = { ts: Date.now(), ...f, country: clean(g.country, 4), city: clean(g.city, 60), mail_ok: 0 };
    let id = null, donde = "d1";
    try {
      const r = await d1("INSERT INTO forms (ts,origen,nombre,email,telefono,empresa,perfil,unidades,mensaje,marketing,pagina,country,city,mail_ok) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0)",
        [reg.ts, f.origen, f.nombre, f.email, f.telefono, f.empresa, f.perfil, f.unidades, f.mensaje, f.marketing, f.pagina, reg.country, reg.city]);
      id = r.meta && r.meta.last_row_id;
      try { await insert("forms", reg); } catch (e) {} // copia de seguridad en Supabase
    } catch (e) {
      donde = "supabase"; // D1 no disponible: el contacto no se pierde
      const row = await insert("forms", reg); id = row && row.id;
    }
    try {
      const m = await avisar(f);
      if (donde === "d1") await d1("UPDATE forms SET mail_ok=?, mail_info=? WHERE id=?", [m.ok ? 1 : 0, m.info, id]);
      else await patch("forms", id, { mail_ok: m.ok ? 1 : 0, mail_info: m.info });
    } catch (e) { /* el dato ya está guardado */ }
    return J({ ok: true });
  } catch (e) { return J({ ok: false }, 500); }
};
